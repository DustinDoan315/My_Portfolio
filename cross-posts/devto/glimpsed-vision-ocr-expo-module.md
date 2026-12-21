---
title: 'On-device OCR in Expo: a Swift module for Apple Vision'
published: false
description: 'How Glimpsed searches screenshots on-device. A Swift Expo module runs Apple Vision, a SQLite queue feeds it, and FTS5 search handles Vietnamese and Japanese.'
tags: reactnative, expo, swift, ocr
cover_image: https://dustindoan.vercel.app/blog/glimpsed-vision-ocr-expo-module/opengraph-image
canonical_url: https://dustindoan.vercel.app/blog/glimpsed-vision-ocr-expo-module
---

You remember the words in a screenshot, never the date you took it. A booking code, a receipt, a tracking number, an address someone sent you once: the camera roll keeps them all and gives you no way to find them again. So I built [Glimpsed](https://dustindoan.vercel.app/apps/glimpsed), an iPhone app that lets you search your screenshots by the text inside them.

![Glimpsed search screen: Find any screenshot by its words](https://dustindoan.vercel.app/apps/glimpsed/1.webp)

![Glimpsed detail screen: Copy text from any image. Text is read on your iPhone. No upload.](https://dustindoan.vercel.app/apps/glimpsed/3.webp)

*From Glimpsed's App Store screenshots: search by the words in a screenshot, and copy text that was read on the phone.*

The one rule I set myself was that nothing leaves the phone. No upload, no account, no "we process your images on our secure servers". That rule decided most of the architecture, and it is why the text recognition lives in a small Swift Expo module instead of in JavaScript.

This post walks through the whole path with real code from the app: the Swift module, the bridge, the job queue that feeds it, and the SQLite full-text search on top. Glimpsed is built with Expo SDK 58 and React Native 0.88 and targets iOS 16.4. If you only want the pattern, it is this: send an ID across the bridge, do the heavy work in Swift on a background queue, send back only text, and keep every product decision in TypeScript.

## Why the OCR isn't in JavaScript

When you are a React Native developer, the first instinct is to look for a package. For OCR that means one of two things: a JavaScript or WebAssembly engine that you ship inside the app, or a cloud API. The cloud API breaks the one rule. The bundled engine works against everything React Native is bad at: you have to decode a full-resolution image, move its pixels into the JavaScript runtime and run a heavy model there, while the person is scrolling the same screen.

Meanwhile iOS already ships a very good text recognizer. Apple's Vision framework (`VNRecognizeTextRequest`) is on every iPhone, runs on the device, reads many languages including Vietnamese and Japanese, and costs nothing in bundle size because there is no model to download. The only thing standing between it and my React Native app was a bridge.

So the split I went with is simple:

- **Swift:** load the image from Photos, run Vision, return text and line boxes.
- **JavaScript:** decide what to read and when, store the results, search them.

The image itself never crosses the bridge. Only an asset ID goes in, and only strings and numbers come out:

![Glimpsed's OCR path: the job queue in TypeScript sends an asset ID to Swift, PhotoKit loads the image at 2048 px or less, Vision reads it, and text and line boxes come back to TypeScript, which folds and indexes them into SQLite FTS5.](https://dustindoan.vercel.app/blog/glimpsed-vision-ocr-expo-module/diagrams/1.png)

*The image itself never crosses the bridge: an asset ID goes in, text and line boxes come out.*

Vision was in the plan from the first day, next to Google's ML Kit for the Android build. The Android version is the same module, written in Kotlin with the same name and the same result shape, so the TypeScript above it doesn't know which phone it runs on.

## The Swift module

With the Expo Modules API, a native module is a Swift class with a `definition()` that lists what JavaScript can call. Here is the part of Glimpsed's `ScreenshotText` module that does OCR (the real file also handles text detection and redaction, which I'll leave for another post):

```swift
import ExpoModulesCore
import Photos
import UIKit
import Vision

public class ScreenshotTextModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ScreenshotText")

    // AsyncFunction runs off the JavaScript thread; the image never crosses the bridge, only text and boxes do.
    AsyncFunction("recognizeText") { (assetId: String, allowNetwork: Bool) -> [String: Any] in
      autoreleasepool {
        ScreenshotTextRecognizer.recognize(assetId: assetId, allowNetwork: allowNetwork)
      }
    }.runOnQueue(DispatchQueue.global(qos: .utility)) // Background reading must yield to scrolling.

    // The languages text is read in, so JavaScript can re-read screenshots when they change.
    Function("recognitionLanguages") { () -> [String] in
      ScreenshotTextRecognizer.makeRequest().recognitionLanguages
    }
  }
}
```

Three small things in there matter more than they look.

`AsyncFunction` returns a promise in JavaScript, and `.runOnQueue(...)` picks where the Swift closure runs. I put it on a `.utility` queue on purpose. OCR is background work: if the person is scrolling their library at the same time, the scroll should win.

`autoreleasepool` wraps each call. Every recognition decodes an image, and over a long indexing run those temporary objects add up if nothing drains them between calls.

`recognitionLanguages` is a plain synchronous `Function` because it is cheap. JavaScript uses it to notice when the phone's languages change, which matters later for the queue.

The module is wired up with an `expo-module.config.json` next to it, and the same name works on Android, where a Kotlin version of the module uses Google's ML Kit instead of Vision. JavaScript doesn't know or care which one it is talking to.

```json
{
  "platforms": ["apple", "android"],
  "apple": { "modules": ["ScreenshotTextModule"] },
  "android": { "modules": ["expo.modules.screenshottext.ScreenshotTextModule"] }
}
```

## Loading the image from Photos

Glimpsed doesn't copy your screenshots. It keeps a reference to the Photos asset and loads the image only when it needs to read it. Two details here saved me a lot of trouble:

```swift
enum ScreenshotTextRecognizer {
  // Screenshots are mostly UI text; 2048 px on the long side keeps small text legible without full-resolution decoding.
  static let maxDimension: CGFloat = 2048

  static func loadImage(assetId: String, allowNetwork: Bool) -> (image: UIImage?, status: String) {
    guard let asset = PHAsset.fetchAssets(withLocalIdentifiers: [assetId], options: nil).firstObject else {
      return (nil, "missing")
    }

    let options = PHImageRequestOptions()
    options.isSynchronous = true
    options.deliveryMode = .highQualityFormat
    options.resizeMode = .fast
    options.version = .current
    options.isNetworkAccessAllowed = allowNetwork

    let longSide = CGFloat(max(asset.pixelWidth, asset.pixelHeight, 1))
    let scale = min(1, maxDimension / longSide)
    let targetSize = CGSize(
      width: max(1, CGFloat(asset.pixelWidth) * scale),
      height: max(1, CGFloat(asset.pixelHeight) * scale)
    )

    var image: UIImage?
    var info: [AnyHashable: Any]?
    PHImageManager.default().requestImage(
      for: asset, targetSize: targetSize, contentMode: .aspectFit, options: options
    ) { result, resultInfo in
      image = result
      info = resultInfo
    }

    guard let image, image.cgImage != nil else {
      if (info?[PHImageResultIsInCloudKey] as? Bool) == true { return (nil, "icloud") }
      return (nil, "failed")
    }
    return (image, "ok")
  }
}
```

First, the size cap. Screenshots are UI text, so there is no point decoding every pixel. Capping the long side at 2048 px keeps small text readable while keeping each decode lighter.

Second, iCloud. With iCloud Photos on, many screenshots exist on the phone only as a thumbnail. `isNetworkAccessAllowed` is passed in from JavaScript, so background indexing never downloads anything on its own. If the full image is in iCloud, the module answers `"icloud"` instead of failing, and the app can show "these need a download" and let the person decide. Note that the request is synchronous, which is fine only because the whole call already runs on that background queue.

## The Vision request

```swift
static func makeRequest() -> VNRecognizeTextRequest {
  let request = VNRecognizeTextRequest()
  request.recognitionLevel = .accurate
  request.usesLanguageCorrection = true
  let supported = (try? request.supportedRecognitionLanguages()) ?? []
  // Languages once chosen for Glimpsed stay in the list, so switching back doesn't re-read the whole library.
  let languages = recognitionLanguages(supported: supported, preferred: Locale.preferredLanguages + AppLanguage.read)
  if !languages.isEmpty { request.recognitionLanguages = languages }
  // Without detection Vision reads with the first language's model only, so a Japanese line on a phone set to English
  // first comes back as Latin guesses. Detection picks the model per image; English and Vietnamese read the same.
  request.automaticallyDetectsLanguage = true
  return request
}
```

I use `.accurate` rather than `.fast`. This runs in the background, so I'd rather wait a little longer per screenshot and get booking codes right.

Languages were the part my first version got too narrow. Vision only reads scripts you ask for, and I hard-coded English and Vietnamese, which is what I read every day (Vision calls Vietnamese `vi-VT`, not `vi-VN`). A Japanese line in that setup comes back as Latin-letter guesses. I widened it when I translated the app into Japanese, Spanish and Portuguese, because an app in Japanese that can't read Japanese screenshots makes no sense. The change has two parts. The language list now starts with the phone's own languages that Vision supports, with English and Vietnamese always added at the end. And `automaticallyDetectsLanguage` (iOS 16 and later) lets Vision choose the right model per image, because without it Vision reads with the first language's model only.

A phone language in a new script changes what Vision would have read, so it changes the pipeline key you'll see in the queue section below, and every saved screenshot is read once more. That is the price of versioning what you derive, and I'd pay it again.

## Coordinates: Vision is upside down

Vision returns each line with a bounding box normalized to 0…1, but with the origin at the bottom left. UIKit and React Native put it at the top left. I convert once, in Swift, so nothing above the bridge has to think about it:

![The same line box measured from two origins: in Vision the origin is at the bottom left and its top edge is maxY 0.74; in UIKit the origin is at the top left and its y is 0.26, which is 1 minus maxY.](https://dustindoan.vercel.app/blog/glimpsed-vision-ocr-expo-module/diagrams/2.png)

*One line box, two origins. The numbers are an example.*

```swift
var lines: [[String: Any]] = []
for observation in request.results ?? [] {
  guard let candidate = observation.topCandidates(1).first else { continue }
  // Vision boxes are normalized to the upright image with a bottom-left origin; store them top-left like UIKit.
  let box = observation.boundingBox
  lines.append([
    "text": candidate.string,
    "x": box.minX,
    "y": 1 - box.maxY,
    "width": box.width,
    "height": box.height,
  ])
}

return [
  "status": "ok",
  "text": lines.compactMap { $0["text"] as? String }.joined(separator: "\n"),
  "lines": lines,
  "languages": request.recognitionLanguages,
]
```

I keep the boxes, not only the text. They turned out to be useful for much more than I planned: putting lines back in reading order (Vision doesn't always return them top to bottom), dropping the status bar's "9:41" and "5G 82%" from the saved text, and later for finding what to black out when someone shares a screenshot.

## The JavaScript side

On the JavaScript side the module gets a thin typed wrapper. Every result is a discriminated union, and the wrapper never throws:

```ts
import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

export type RecognizedLine = {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type TextRecognitionResult =
  | { status: 'ok'; text: string; lines: RecognizedLine[]; languages: string[] }
  | { status: 'missing' | 'icloud' | 'failed' };

type ScreenshotTextModule = {
  recognizeText(
    assetId: string,
    allowNetwork: boolean
  ): Promise<TextRecognitionResult>;
  // Optional: older development builds always read English and Vietnamese.
  recognitionLanguages?(): string[];
};

const screenshotText = requireOptionalNativeModule(
  'ScreenshotText'
) as ScreenshotTextModule | null;

export function textRecognitionAvailable() {
  return (
    (Platform.OS === 'ios' || Platform.OS === 'android') &&
    screenshotText !== null
  );
}

export async function recognizeScreenshotText(
  assetId: string,
  allowNetwork: boolean
): Promise<TextRecognitionResult> {
  if (!textRecognitionAvailable() || !screenshotText)
    return { status: 'failed' };
  try {
    return await screenshotText.recognizeText(assetId, allowNetwork);
  } catch {
    return { status: 'failed' };
  }
}
```

`requireOptionalNativeModule` instead of `requireNativeModule` means a build without the module (Expo Go, web, an old dev client) gets `null` instead of a crash at import time. Newer functions are typed as optional for the same reason: when I add something to the Swift side, a development build from last week still runs, it just doesn't get the new feature until I rebuild.

## Feeding it: a job queue in SQLite

Reading one screenshot is easy. Reading a whole library, surviving force quits, iCloud downloads and edited images, is the actual work. Glimpsed keeps a job table in SQLite (through `expo-sqlite`) with one row per screenshot, and a single key that says exactly what was read:

```sql
INSERT INTO ocr_jobs (item_id, job_key, state, attempts, failure, updated_at)
SELECT id, source_ref || '|' || source_revision || '|' || ?, 'pending', 0, NULL, ?
FROM items
WHERE source_ref IS NOT NULL AND source_revision IS NOT NULL
  AND (ocr_key IS NULL OR ocr_key <> source_ref || '|' || source_revision || '|' || ?)
ON CONFLICT(item_id) DO UPDATE SET
  job_key = excluded.job_key, state = 'pending', attempts = 0, failure = NULL,
  updated_at = excluded.updated_at
WHERE ocr_jobs.job_key <> excluded.job_key
```

The job key is the asset, its revision and a pipeline key. If a screenshot is edited, its revision changes and it is read again. If I change how recognition works, I bump a version and everything is read again once. If nothing changed, running this query a hundred times does nothing, which is exactly what you want from a query that runs on every app start.

The pipeline key also includes the phone's reading languages, but only the ones in a non-Latin script. Adding Japanese to the phone re-reads the library once so Japanese text becomes searchable. Switching the app to Spanish re-reads nothing, because English and Vietnamese already cover those letters.

The runner itself is a plain loop in React that only runs while the app is in the foreground:

```ts
while (AppState.currentState === 'active') {
  const job = await retryWhileLocked(() => claimNextJob(database));
  if (!job) break;
  // A throwing job is charged an attempt and must not strand the rest of the queue.
  const result = await recognizeScreenshotText(
    job.sourceRef,
    allowNetworkRef.current
  ).catch(() => ({ status: 'failed' as const }));
  if (result.status === 'ok') {
    await retryWhileLocked(() => completeJob(database, job, result));
  } else {
    await retryWhileLocked(() => failJob(database, job, result.status));
  }
  // Recognition is heavy; leave the CPU free between screenshots so scrolling stays smooth.
  await new Promise((resolve) => setTimeout(resolve, JOB_PAUSE_MS));
}
```

(Trimmed: the real loop also re-queues screenshots added mid-run and refreshes progress in the UI.)

A few rules keep it honest:

- **Claiming a job** happens in an exclusive transaction that marks it running and counts the attempt, so one job is never read twice.
- **Finishing a job** writes the OCR text, the line boxes, the item's key and the search text in one transaction. If the screenshot changed while Vision was reading it, the write is skipped.
- **A force quit** can leave a job marked running. On the next start it goes back to pending, unless it already used all three attempts, in which case it is marked failed so a screenshot that crashes recognition can't crash-loop the app.
- **iCloud and missing** screenshots don't retry automatically. They wait for the person to tap retry. Only that retry may download from iCloud; background indexing never does.
- **The 100 ms pause** between screenshots is there so the UI thread gets room to breathe during a long run.

![Job states: a pending job is claimed and becomes running. Running ends as done, failed after three attempts, or waiting when the image is in iCloud or missing. A quit mid-read puts it back to pending if attempts are left; a retry tap moves waiting back to pending; an edited screenshot or a new pipeline key moves done back to pending.](https://dustindoan.vercel.app/blog/glimpsed-vision-ocr-expo-module/diagrams/3.png)

*The life of one job in the queue.*

## Search: SQLite FTS5, folded

The recognized text goes into a SQLite FTS5 virtual table, kept in sync with the main table by triggers. Full-text search on the phone was the easy part. Making it match the way people type was not.

Vietnamese is the example I care about most. Nobody types "Đường" into a search box on the go; they type "duong". So both the indexed text and the query are folded the same way before they meet:

```ts
export function foldText(text: string) {
  return (
    text
      .normalize('NFKD')
      // A plain \p{M} with a callback: Hermes ignores a negated property class such as [^\P{M}\u2026] and keeps every mark.
      .replace(/\p{M}/gu, (mark) =>
        mark === '\u3099' || mark === '\u309A' ? mark : ''
      )
      .normalize('NFC')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
  );
}
```

![Folding: Đường becomes Đuong after decomposing and dropping accent marks, then duong after mapping đ to d and lowercasing. A typed query duong folds the same way, so it matches. The Japanese ガ keeps its voicing mark.](https://dustindoan.vercel.app/blog/glimpsed-vision-ocr-expo-module/diagrams/4.png)

*The indexed text and the query are folded the same way before they meet.*

Decompose, drop the accent marks, compose again, and map `đ` to `d` by hand because it isn't an accent mark at all. Japanese voicing marks are kept so ガ doesn't turn into カ. And note the comment. My first version used a negated property class like `[^\P{M}]`, which works in Node, but Hermes ignores it and keeps every mark, so on the phone Vietnamese accents survived the folding, and a search typed without accents could miss text that had them. The fix is a plain `\p{M}` with a callback. Unit tests in Node run on V8 and won't catch that, so check text code like this on a device too.

Japanese and Chinese have a second problem: no spaces between words, while FTS5's default tokenizer only splits words at spaces and punctuation. Glimpsed puts a space around every one of those characters before indexing, and searches them as an ordered phrase, so 成田 finds 東京成田空港.

The query itself is never passed to FTS5 raw. Every term is quoted and prefix-matched, so a pasted `"`, `*`, `NEAR` or `-` can't break the query or change its meaning:

```ts
export function buildMatchQuery(input: string) {
  const groups: string[] = [];
  let count = 0;
  for (const chunk of input.split(/\s+/)) {
    const terms = queryTerms(chunk).slice(0, MAX_QUERY_TERMS - count);
    if (!terms.length) continue;
    count += terms.length;
    // Characters of a script without spaces must sit side by side, as typed; other words may appear anywhere.
    if (UNSPACED_CHARACTER.test(chunk)) groups.push(`"${terms.join(' ')}"*`);
    else groups.push(...terms.map((term) => `"${term}"*`));
  }
  return groups.length ? groups.join(' ') : undefined;
}
```

How fast is it? I don't have honest iPhone numbers yet, so I won't make some up. The one scale run I have written down is on the Android build, in the emulator, with the same queue and search code: 1,100 generated screenshots, each with a unique two-word code. Import took under 10 seconds. Reading took about 7 minutes, roughly 2.7 screenshots a second, and memory stayed flat between 268 and 295 MB. No job failed, none ran twice, and search found 1,086 of the 1,100 codes. Four of the misses were the Japanese model reading "ll" in "willow" as 川, which is now fixed. Treat those as numbers for the queue, not for Vision: an emulator is not a phone.

## What I learned

Looking back at the code, the pattern I'd repeat on any app like this is to **version everything you derive**. Glimpsed has three separate version numbers: one for how screenshots are read, one for how lines are put in reading order, and one for how search text is built. The last two have already been bumped to fix real problems (status bar text in the saved text, Japanese search), and each fix reached every existing user with a one-line change. Better still, they rebuild from what is already saved, without reading a single screenshot again. The first one hasn't needed a bump yet, but the day it does, re-reading every library is one line away.

The other lesson is about where the bridge goes. Put it where the data is smallest: an asset ID in, text and boxes out. Everything heavy stays on one side of the bridge, and everything that needs product decisions (what to read, when, what to retry, how to search) stays in TypeScript, where I can test it with plain Node tests and change it without a native rebuild.

If you are about to write your own Expo module for heavy native work, this is the short checklist I'd hand you:

- **`AsyncFunction` plus `runOnQueue`:** keep the work off the JavaScript thread, at a priority that lets scrolling win.
- **Small results:** pass IDs and return strings and numbers, never image data.
- **A status union, not exceptions:** return `missing`, `icloud` or `failed` so the caller can decide what to do with each.
- **`requireOptionalNativeModule`:** builds without the module, or with an older version of it, keep running.
- **Idempotent jobs in SQLite:** key each job by what it read, so restarts and repeats are free.

Two bugs shaped that last point, and both are what I'd guard against from day one next time. In one, a job that threw wasn't charged an attempt, and a job interrupted mid-read was put back in the queue on every launch even after it had used all its attempts, so one bad screenshot could loop forever. Now a throwing job uses up one of its three attempts, a job out of attempts is marked failed, and the queue moves on. In the other, a database lock ended every indexing run after 10 screenshots, until the job transactions learned to retry on a lock. Neither shows up with a library of 20 test screenshots, so test a background queue with a big library and with crashes on purpose before you trust it.

If you are building something similar in Expo and want to compare notes, [get in touch](https://dustindoan.vercel.app/contact). And if you take a lot of screenshots, [Glimpsed is on the App Store](https://dustindoan.vercel.app/apps/glimpsed).
