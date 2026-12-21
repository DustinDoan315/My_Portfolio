---
title: 'Freespan: a 3D desk planner on RealityKit, with no login'
published: false
description: 'How I''m building Freespan, an iPhone app that shows what fits on your desk. The geometry is a plain Swift package, RealityKit only draws it, and everything is saved as local files with no account.'
tags: realitykit, swift, ios, threejs
cover_image: https://dustindoan.vercel.app/blog/freespan-realitykit-desk-planner/opengraph-image
canonical_url: https://dustindoan.vercel.app/blog/freespan-realitykit-desk-planner
---

Freespan is an iPhone app I'm building to answer one question before you buy something for your desk: will it fit, and where? You enter your desk's size or mark it with the camera, add products with their real dimensions, and move them around a 3D model of the desk. The app tells you how much room is left, what fits in a gap, and how to rearrange things to clear space.

**Freespan isn't released.** It's a prototype that runs in the simulator, and live AR hasn't been tested on a real iPhone yet. I'll say which parts are built and which aren't as I go.

![Freespan editor: a 140 × 70 cm desk in 3D with a laptop, organizer, plant and lamp. The lamp is selected and its distance from the left and back edges is shown.](https://dustindoan.vercel.app/blog/freespan-realitykit-desk-planner/desk.webp)

![Import item form: name, category, 3D shape, an optional link, a Read a size screenshot button, and width, depth and height fields in cm, mm or inches.](https://dustindoan.vercel.app/blog/freespan-realitykit-desk-planner/item-import.webp)

*Simulator screenshots from the December 12 build. The 3D look has changed since, but the editor and the import form work the same way.*

Two rules shaped most of the code. The first is that Freespan never asks you to sign in. There is no account, so there is no server holding your desk. The second is that the 3D view never decides whether something fits. A plain Swift package does the maths in centimetres, and RealityKit only draws the answer.

## Geometry first, RealityKit second

The core is a Swift package called FitCore. It knows about desks, items, reserved areas, shelves, fit checks, free space and auto arrange, and it imports nothing but Foundation. Every number in it is in centimetres, measured from the desk's back-left corner, with X to the right and Z toward you. The comment at the top of the file says it plainly:

```swift
// Desk-local centimetres. Origin at back left, X right, Z toward the user.
// The solver never stores a vertical coordinate.
struct Point: Codable, Equatable {
    var x, z: Double
}
```

The app target is SwiftUI and RealityKit on iOS 17. It reads a `Desk` from FitCore and turns it into entities, and that is the only place centimetres become metres. The same split holds for the browser demo, which shares the product catalog and a set of test cases with the iPhone app:

![shared/catalog.json feeds two paths. On iOS, the FitCore Swift package does the geometry and a SwiftUI and RealityKit app draws it. On the web, build-web.cjs writes the 8 web products into catalog.js and a Three.js demo uses geometry.js. tests/desk-cases.json is read by both swift test and node --test.](https://dustindoan.vercel.app/blog/freespan-realitykit-desk-planner/diagrams/1.png)

*One catalog, two clients, and one fixture file that both geometry engines have to agree on.*

This paid off early. On December 18 the Mac I was building on had no iOS simulator runtime, and the 9 GB download didn't finish. The UI and RealityKit tests couldn't run that day, and the commit messages say so. But `swift test --package-path ios` doesn't need a simulator, so the geometry tests still ran and passed. The rendering work could wait. The maths couldn't.

## One ARView for live AR and the studio

There are two ways to look at a desk. In live AR, the app draws your items on the real table through the camera. Everywhere else, which is most of the time, it shows the desk on a lit studio set. Both use the same `ARView`. Only the camera mode and what goes around the desk differ:

```swift
let v = ARView(frame:.zero, cameraMode:live ? .ar : .nonAR,
               automaticallyConfigureSession:false)
if live {
    let config = ARWorldTrackingConfiguration()
    config.planeDetection = [.horizontal]
    if ARWorldTrackingConfiguration.supportsFrameSemantics(.sceneDepth) {
        config.frameSemantics.insert(.sceneDepth)
    }
    v.session.delegate = self
    v.session.run(config)
} else {
    v.environment.background = .color(SceneStyle.floor)
    camera.camera.fieldOfViewInDegrees = SceneStyle.fieldOfView
    // a key light with shadows, a fill light, and on iOS 18 a studio HDRI
}
```

Keeping one view meant one scene graph, one set of gestures and one code path for placing items. The studio set (floor, desk legs, a small room behind the desk) is only added when `live` is false, and a model test checks that none of it appears over the camera feed.

The studio camera took a few tries. I wanted a nearly flat look, like a floor plan you can tilt. RealityKit's orthographic camera needs iOS 18, and I wasn't sure `ARView` supports it, so the first version used a 14° telephoto lens instead, which looks almost flat and works on iOS 17. When I redesigned the scene a day later, I widened it to 26°. What stayed is how the camera is placed: it frames the circle traced by the desk's corners, not the desk itself, so turning the desk 360° never changes the camera's distance.

## Dragging on a plane, not on the models

A drag has to feel like sliding an object on a table. So a drag never hits a model. The finger's ray is intersected with the desk plane at height zero, in desk coordinates, and the result is a point in centimetres:

```swift
// Caller provides a normalized ray in desk-local metres. `range` caps how far
// along the ray a hit may be; 8 m suits a hand-held AR camera.
static func intersection(origin: SIMD3<Float>, direction: SIMD3<Float>,
                         range: Float = 8) -> Self? {
    guard direction.y < -0.04 else { return nil }
    let t = -origin.y / direction.y
    guard t > 0 && t < range else { return nil }
    let p = origin + t * direction
    return Point(x:Double(p.x) * 100, z:Double(p.z) * 100)
}
```

A ray that points up, or almost level with the desk, gives no point, and the item stays where it was. This is the same function in live AR and in the studio. The only difference is the range: in the studio it grows with the camera distance, because the camera can sit far back from a big desk and rays to its far corners run longer than that.

![A drag in four steps: a ray from the finger in desk space, a hit on the desk plane at y = 0 giving x and z in cm, Desk.move sweeping x then z and stopping at the first edge or item, then the entity position set to cm divided by 100.](https://dustindoan.vercel.app/blog/freespan-realitykit-desk-planner/diagrams/2.png)

*RealityKit supplies the ray and draws the result. FitCore decides where the item may go.*

`Desk.move` then decides where the item may actually go. A fast flick can jump the finger across a whole item in one frame, so it can't just check the end point. It sweeps one axis at a time and stops at the first thing in the way, which also lets an item slide along the side of whatever it bumped into.

## Turning boxes into points

Every check in Freespan comes down to rectangles on the desk: the footprint of each item, each area you marked as reserved, and the area under a shelf if the item is too tall for it. Asking "does this rectangle overlap any of those?" for every candidate position is fiddly. Freespan asks a simpler question instead.

![Left: a 20 by 14 cm item checked against a reserved rectangle, rectangle against rectangle. Right: the reserved rectangle grown by 10 cm on each side and 7 cm front and back, and the item reduced to its centre point. The item is clear if its centre is outside every grown box.](https://dustindoan.vercel.app/blog/freespan-realitykit-desk-planner/diagrams/3.png)

*Grow each block by half the item's width and depth, and the item becomes a point.*

Grow every block by half the moving item's width and depth, shrink the desk by the same amount, and the item is clear exactly when its centre point is outside every grown block. Finding the nearest clear spot then needs no grid search. If the point you asked for is blocked, the nearest clear centre has to sit on one of a small set of lines: your x or z, a desk limit, or an edge of a grown block. `Desk.nearest` tries every crossing of those lines, closest first, and returns the first one that's clear:

```swift
let xs = unique([p.x, g.w/2, width-g.w/2] + boxes.flatMap { [$0.left, $0.right] }, g.w/2, width-g.w/2)
let zs = unique([p.z, g.d/2, depth-g.d/2] + boxes.flatMap { [$0.back, $0.front] }, g.d/2, depth-g.d/2)
// Test the closest candidates first and stop at the first clear one.
candidates.sort { ($0.distance, $0.order) < ($1.distance, $1.order) }
return candidates.first { c in !boxes.contains { $0.contains(c.point) } }?.point
```

Adding, swapping and rotating all use this. When you turn an item and it no longer fits where it is, it moves to the nearest place it does fit. If there is none, it stays at its last valid angle. An item turned to an odd angle, like 45°, uses the rectangle that encloses it, so it may show some spare room at the corners, but it never claims room it doesn't have.

## Models are drawn to fit the box

Each product in the catalog has an outside size in centimetres, and that box is what the geometry uses. The 3D model only has to look right inside it. Two products use photoreal USDZ models from Poly Haven (CC0); the rest are built from RealityKit primitives in code. Either way, the last step scales the model's visual bounds to the catalog size and sets its collision shape to that exact box:

```swift
// Normalize visual bounds, including the tilted lamp arm and foliage.
let bounds = root.visualBounds(relativeTo:pivot)
root.scale = size / bounds.extents
root.position = -SIMD3<Float>(bounds.center.x, bounds.min.y, bounds.center.z) * root.scale
pivot.components.set(CollisionComponent(shapes:[
    .generateBox(size:size).offsetBy(translation:[0, size.y/2, 0])
]))
```

So a lamp whose arm leans past its base still fills exactly 15 × 15 × 42 cm, and a tap anywhere inside that box selects it. Model tests measure each product's visual bounds and base height at 0° and 90°, for the full model and the plain box mode.

## Showing where the free space is

A planner that only says "doesn't fit" makes you guess where to try next. So the editor shades the free space and puts a tag on the best spot, with how many products fit there. Two FitCore functions do this.

`usableRegion(for:)` returns the free area as rectangles, minus any strip too narrow for even the smallest product. It uses the same grown-block idea: for each product size, find every centre where it could stand, then take the union of the footprints.

`freeSpot` picks the one rectangle to tag. The biggest empty rectangle is often a long thin strip along the front edge, which is technically roomy and useless in practice. So the score drops for long strips:

```swift
let area = w * d
let score = area * min(1, min(w, d) / (0.55 * max(w, d)))
```

A spot whose short side is at least 55% of its long side keeps its full area as the score. A 140 × 17 cm strip loses to a 29 × 70 cm spot at the side of the desk, even though it has more area. That exact case is one of the tests.

![Auto arrange screen: a top-down map of the desk with numbered items, a green clear area at the front, Before and Preview buttons, the edge to clear, a 1 cm minimum gap and pins to keep items in place.](https://dustindoan.vercel.app/blog/freespan-realitykit-desk-planner/auto-arrange.webp)

![Top view of a desk with a white organizer, a dark monitor stand and a white KUGGIS box in a row along the back edge.](https://dustindoan.vercel.app/blog/freespan-realitykit-desk-planner/retail-top.webp)

*Simulator, December 12 build. Left: Auto arrange with the front edge cleared, before and after. Right: the top view.*

Auto arrange goes one step further. You pick an edge to clear (front, left or right), pin anything that should stay, and set a minimum gap. In its **Most space** mode, the search turns the desk so the edge you want clear is always at the front, then packs the other items from the back in a few different orders and from both sides, and measures the largest clear rectangle that touches that edge. If your current layout already meets the gap and scores at least as well, it keeps your layout. Apply is one undo step. A newer **Smart layout** mode works differently: it places each item, largest first, at the nearest clear spot to where that kind of item usually goes, such as screens at the back centre, lights to the side and chargers within reach.

## No login: everything is a file

With no account, the phone is the only place your data lives. That turned out to be simple to build and easy to reason about, as long as every file is treated as something that can be damaged.

![On the phone: Documents/FitSpot-library-v2.json holds every saved desk, written atomically. Application Support/Imports/UUID/item.json holds one of your own items, with optional thumb.png and size.jpg. Leaves only when you share it: a layout JSON with catalog and import references and sizes in cm, but no item names, photos or links. Not in the app: no account, no server, no upload; size screenshots are read on the phone with Vision.](https://dustindoan.vercel.app/blog/freespan-realitykit-desk-planner/diagrams/4.png)

*Where Freespan keeps things. Nothing leaves the phone unless you share a layout or a shopping list.*

Saved desks live in one JSON file. Real desks save themselves a second after each change and when the app goes to the background. The sample desk only saves when you ask, so trying it never fills your library. Undo keeps the last 40 edits for the session.

Your own products, the ones you add by typing their size, get a folder each. A new item is written to a hidden staging folder first and moved into place only when every file in it is written, so a crash halfway through never leaves a half item behind:

```swift
let staging = root.appendingPathComponent("." + UUID().uuidString)
try files.createDirectory(at:staging, withIntermediateDirectories:false)
defer { try? files.removeItem(at:staging) }
try JSONEncoder().encode(item).write(to:staging.appendingPathComponent("item.json"))
try crop?.write(to:staging.appendingPathComponent("size.jpg"))
try thumbnail?.write(to:staging.appendingPathComponent("thumb.png"))
try files.moveItem(at:staging, to:directory(item.id))
```

Every file is checked again when it's read. An item with an empty name, a size outside 0.1 to 500 cm, or a link that isn't plain `https` is skipped, and the app tells you some items couldn't be read instead of crashing. If the saved desks file can't be decoded completely, the app still opens the desks it can read, and it stops saving until the problem is fixed, so it never overwrites the only copy of your other desks with a shorter list.

Sharing a layout exports a versioned JSON file. Products in it are references, like `catalog:Plant@1`, with the catalog revision, so the app can warn you when a product's dimensions have changed since you planned with it. Your own items appear as `import:` and a UUID. Their names, photos and shop links stay on your phone, so a shared layout doesn't carry them.

To add your own item, you can type its size or tap **Read a size screenshot** and crop a product page's size table. Apple's Vision framework reads the text on the phone, the same approach I wrote about in [On-device OCR in Expo](https://dustindoan.vercel.app/blog/glimpsed-vision-ocr-expo-module). The parser only accepts sizes labelled as width, depth and height, rounds up to the next millimetre, and refuses anything that looks like a shipping or package size, in English and a handful of other languages, because a box size is not a product size.

Sync between devices isn't built. Whatever I add for it has to work without a sign-in screen, because that rule isn't changing.

## The same desk in a browser

Freespan also has a web demo in Three.js. It plans one fixed desk, runs the same kind of fit and drag checks in `geometry.js`, and can export a layout as JSON that the iPhone app imports.

![The Three.js web demo showing Auto arrange in two themes, Warm Studio and Precision HUD, with the same desk map, edge choice, gap and pinned items.](https://dustindoan.vercel.app/blog/freespan-realitykit-desk-planner/web-arrange.webp)

*The web demo's Auto arrange, December 12. Both themes run the same planner.*

Two engines in two languages will drift apart unless something stops them. Two things do. The 8 web products aren't written by hand: `node shared/build-web.cjs` generates them from the same `catalog.json` the iPhone app bundles, and a test fails if the generated file is out of date. And `tests/desk-cases.json` holds fit cases with expected answers, such as "an organizer that misses by one millimetre" or "fits after turning", which `swift test` and `node --test` both run. The suggested layouts from auto arrange can still differ between the two, because the search strategies differ, and the README says so.

## What isn't done

This is a prototype, and the list of untested things is long:

- **Live AR on a real iPhone.** The capture flow is written: tap the back-left corner, the back-right corner and a point on the front edge, then check the outline. It hasn't run on a device yet, so I don't know how far the measurements drift.
- **Measurement accuracy.** Desk sizes from AR taps are estimates rounded to whole centimetres. There is no depth-based edge refinement and no tested error margin. Until there is, typing the size is the reliable path.
- **Real products.** Three products link to real IKEA listings, checked on December 12. The other eight are illustrations with estimated prices.
- **The bigger question.** A fresh-install walkthrough on December 19 made a fair point: people rarely worry whether a $20 lamp fits. They worry about a monitor arm, an ultrawide screen or a new desk, which are expensive and bulky to return. The fit engine doesn't care how big an item is, so it can answer that question too.

## Takeaways

If you're building something similar with RealityKit, these are the choices I'd make again:

- **Keep the geometry in a plain Swift package.** It's faster to test, it runs without a simulator, and it can't quietly depend on what the renderer does.
- **Make the model fit the data, not the other way round.** Scale every model to the catalog box and use that box for collisions, so what you see and what's checked never disagree.
- **Drag on a plane.** Intersect the finger's ray with the surface, not with the models, and sweep the move so a fast drag can't skip through anything.
- **Treat local files as untrusted.** Write in a staging folder, validate on read, and stop saving rather than overwrite data you couldn't read.

Freespan isn't on the App Store yet. If you've built AR measuring on iPhone and have opinions about drift, [get in touch](https://dustindoan.vercel.app/contact).
