---
title: 'The build changes that get apps rejected, and how to catch them'
published: false
description: 'Purpose strings, prices and privacy promises drift away from what you wrote by the time a build reaches App Review. Here is what I compare before I submit, with real examples from my own apps.'
tags: ios, appstore, release, mobile
cover_image: https://dustindoan.vercel.app/blog/what-gets-apps-rejected/opengraph-image
canonical_url: https://dustindoan.vercel.app/blog/what-gets-apps-rejected
---

Between September and December, five of my apps came back from App Review at least once: [Inkly](https://dustindoan.vercel.app/apps/inkly), [Glimpsed](https://dustindoan.vercel.app/apps/glimpsed), [Sidestep](https://dustindoan.vercel.app/apps/sidestep), [FitThru](https://dustindoan.vercel.app/apps/fitthru) and [Copyshape](https://dustindoan.vercel.app/apps/copyshape). The email is always the same line, "There's an issue with your submission", and the reason waits for you in App Store Connect.

When I went back through the commits I made after each one, very few of the fixes touched code I had just written. Most of them fixed text: a permission prompt, a price in a screenshot, a sentence in a privacy policy, a step in the review notes. Each one had been right at some point. By the time the build reached a reviewer, something underneath it had changed, and the text hadn't.

This post is about that drift: where it hides in an iOS app, what it looked like in my apps, and how I check for it now. Part of the check is [Keelmark](https://keelmark.dev), a small open-source CLI I build. I'll be precise about what it checks today and what is still a list I go through by hand.

## One purpose string, three places

Inkly is an Expo app: you take a photo and it writes a short caption about the moment. In September it was rejected under Guideline 5.1.1(ii), which ends with one plain sentence: "Ensure your purpose strings clearly and completely describe your use of the data." It took four submissions over about three weeks before Inkly was approved. I didn't keep the reviewer's wording for every round, so the rest of this section sticks to what the commits show.

Here are the camera and photo strings from the build that was rejected:

```xml
<key>NSCameraUsageDescription</key>
<string>Allow $(PRODUCT_NAME) to access your camera for taking photos.</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>Allow $(PRODUCT_NAME) to access your photo library so you can pick images.</string>
```

Apple's [guidance on purpose strings](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-purpose-strings) is more specific than the guideline. A string that "only restates the name of the resource, or promises a general benefit without saying what your app actually does" doesn't meet it. You should name the feature the data makes possible and give a concrete example. "For taking photos" tells you what a camera does. It doesn't say what Inkly does with the photo.

Writing a better sentence took a minute. Finding every place the sentence lived took longer, because in Inkly the camera text was set three times:

- **`ios.infoPlist` in app.json:** "Allow Inkly to access your camera for taking photos."
- **The expo-camera plugin's `cameraPermission` option:** "Allow $(PRODUCT_NAME) to access your camera for taking photos."
- **The committed `ios/InklyDailyVibes/Info.plist`:** the plugin's version, because that is what prebuild had written into it.

The third one is the trap. Back in May I committed the `ios/` folder to keep some native assets in sync. Once `ios/` is in git, EAS builds from it instead of running prebuild, so neither string in app.json reaches the build until you regenerate or edit the native file. You can polish app.json all day and ship the same Info.plist.

![Inkly's camera text in three places: app.json and the expo-camera plugin are only copied by prebuild, which EAS skips once ios/ is committed, so the committed Info.plist is what reaches the .ipa.](https://dustindoan.vercel.app/blog/what-gets-apps-rejected/diagrams/1.png)

*Three places set Inkly's camera text. With ios/ in git, only the committed Info.plist reaches the build.*

The fix commit changed all three places to the same text, one sentence about the feature plus an example:

```json
"infoPlist": {
  "NSCameraUsageDescription": "Allow Inkly to use your camera to capture a photo and create a personal reflection from that photo. For example, you can photograph a moment and turn it into a private quote memory.",
  "NSPhotoLibraryUsageDescription": "Allow Inkly to access photos you choose from your library so you can create a personal reflection and save it as a private memory."
}
```

The same commit changed when Inkly asks. Before, it requested camera access as soon as the home screen mounted, and again every time the app came back to the foreground. Now it asks when you tap the shutter, and if camera access is off, a card says so and offers the photo library instead. Guideline 5.1.1(iv) asks apps to respect the person's permission settings and offer an alternative where they can. I can't tell you which of the two changes mattered more to the reviewer, so I'd make both.

There is a footnote to this story that I only found while writing this post. Inkly's Info.plist still has this:

```xml
<key>NSMicrophoneUsageDescription</key>
<string>Allow $(PRODUCT_NAME) to access your microphone</string>
```

That is expo-camera's default text. The plugin adds a microphone string because the camera can record video, and Inkly never records anything. The string has been in every build since, including the approved ones. Approval doesn't prove a string is fine. It only means nobody flagged it that time. It's on the list for the next release.

## Prices drift the same way

Copyshape is my macOS app for copying text you can't select. It has one in-app purchase, Copyshape Pro. On November 21 I dropped its price from $12.99 to $7.99, and that price lives in more places than you'd think:

- **App Store Connect:** what customers actually pay.
- **The StoreKit configuration file:** what Xcode shows you when you test locally.
- **The sandbox:** what a TestFlight or development build shows when it talks to Apple's test servers.
- **The review screenshot:** the image you attach to the in-app purchase for App Review.

![Copyshape Pro dropped from 12.99 to 7.99 dollars. App Store Connect and the StoreKit file showed 7.99, the sandbox still showed the cached 12.99, and the review screenshot was retaken at 7.99 with a Debug-only price override.](https://dustindoan.vercel.app/blog/what-gets-apps-rejected/diagrams/2.png)

*One price change, four places that show it.*

I changed the StoreKit file that evening. Fourteen minutes later I was retaking the review screenshot at the new price, and the sandbox was still serving the old one from its cache. I ended up adding a Debug-only setting that makes the paywall show the price I give it, so the screenshot matches the price I'm submitting. Release builds ignore it.

None of this got Copyshape rejected, as far as I know. But Guideline 2.1(b) asks for in-app purchases that are "complete, up-to-date, visible to the reviewer and functional", and Guideline 2.3 asks that all your metadata reflect the app and that you "keep them up-to-date with new versions". A screenshot at a price the reviewer won't see is the kind of mismatch that's easy to ship and dull to explain.

## Privacy promises drift too

Copyshape's first privacy policy, from November, was short and friendly. It said the app "doesn't collect any data", that the text goes to your clipboard and "Copyshape doesn't keep a copy", that the free plan's daily count is "kept in your Mac's Keychain", and that "Deleting the app removes its settings."

By December, the code and the policy no longer said the same thing. The app keeps the last result in memory so you can switch output formats, and the previous capture region so you can repeat a capture. The free plan's counter lives in UserDefaults with a copy in the Keychain, and the Keychain copy survives deleting and reinstalling the app. Each capture also writes local diagnostics to the macOS log: whether it worked, the kind of content, line and block counts, timing and recognition confidence. Nothing leaves the Mac, but "doesn't keep a copy" and "deleting the app removes its settings" weren't the full story.

The day after Copyshape's review came back in December, I rewrote the policy for App Review to describe exactly that: what stays in memory and until when, what's stored and where, what survives a reinstall, and what the clipboard does after Copyshape hands text to it. Guideline 5.1.1(i) asks a privacy policy to say what the app collects, how and for what, and to "explain its data retention/deletion policies". A friendly summary can be true and still fail that test. Copyshape is back with App Review as I write this, so I can't tell you yet whether that was the whole problem.

## The listing and the review notes

FitThru checks whether furniture fits through your doors before you buy it. Its 1.0 App Store description said that anything "within about an inch" is called Tight. The app uses 1.5 inches (4 cm). The 1.0 review notes told the reviewer to "choose 'Furniture for my home'" on first launch, a screen the app no longer has. And my website said the app checks "tilting through the door frame", which it doesn't.

None of these got FitThru rejected. Version 1.0 was approved with the inch in it. I found them in November while preparing 2.0, by reading every sentence of the listing next to the app. The description and the review notes were fixed in the 2.0 listing, and the tilting line came off the site. Guideline 2.3 asks for metadata that "accurately reflect[s] the app's core experience", and 2.3.1(a) says misleading marketing, "within or outside of the App Store", is grounds for removal. Review notes that point at a screen the build doesn't have just make the reviewer's job harder, and that's the job you want to be easy.

## When App Review asks questions instead

Twice this autumn, the "issue" wasn't a broken rule but a set of questions. Glimpsed in early November and FitThru a few weeks later both got a Guideline 2.1 information request. Both times I answered in the same six parts, and both apps were approved after that. I keep the answer in the repo now, and paste it into App Review Information, Notes:

```text
1. SCREEN RECORDING AND APP FLOWS
2. PURPOSE AND AUDIENCE
3. HOW TO USE IT
4. EXTERNAL SERVICES
5. REGIONS
6. REGULATED INDUSTRY OR THIRD-PARTY MATERIAL
```

The part I'd copy first is external services, because it's the one that drifts the most as you add SDKs. This is FitThru's:

```text
4. EXTERNAL SERVICES
- Apple StoreKit 2: the Moving Pass purchase, verified on the device.
- Apple RoomPlan and ARKit: the optional room scan, processed on the device.
- FitThru's own server on Cloudflare Workers: when a shopping app shares only a link, the app sends that link to the server, which reads the public product page and returns its title and size text. Only the link is sent.
- No AI services, analytics SDKs, ad networks or sign-in services.
```

If you add an analytics SDK in 1.3 and the notes still say "no analytics SDKs", you've created the same drift as a stale purpose string, just in a file the reviewer reads first.

## Checking it before App Review does

Most of what I've described is reading text against code, and I still do it by hand. The purpose string part is mechanical, so I wrote a tool for it. [Keelmark](https://github.com/DustinDoan315/keelmark-cli) is a local CLI and a read-only MCP server, MIT licensed, with no account and no upload. It works on Expo, React Native, Flutter, Swift and Kotlin projects:

```bash
brew install dustindoan315/keelmark/keelmark
cd your-app
keelmark check
```

What it reads matters more than the rules, because of the Inkly trap. For an Expo app it runs `expo config --type introspect --json`, so the config plugins have run and it sees the Info.plist they produce, not just what app.json says. If `ios/` or `android/` is committed, it reads those instead, because that's what EAS builds from. And if you pass `--ipa`, it also reads the build you're about to upload.

The iOS rules today are small and specific:

- **AP-031:** a purpose string in the `.ipa` differs from the project. Xcode settings like `$(PRODUCT_NAME)` count as matching once they're filled in. It needs the build to run.
- **AP-R03:** a purpose string that only names the permission, like "Allow $(PRODUCT_NAME) to access your microphone". This one comes straight from Inkly's rejection.
- **AP-030:** a purpose string that is empty. App Review rejects it under 5.1.1, and the upload can fail with ITMS-90683.

On Android there's one rule so far, a warning for permissions that need a Play Console declaration.

Here is the iOS part of Keelmark's report on Inkly as it is in git today:

```text
BLOCKER [ios · project] NSMicrophoneUsageDescription names the permission, not the purpose
  closes when: The purpose string says what the app does with the data
NOT RUN AP-031 missing ios submitted-build · put an .ipa/.aab in the project folder, or pass --ipa/--aab
Not ready · 1 blocker · 0 warnings · 2 rules run, 1 not run
```

That's the forgotten microphone string. AP-031 didn't run because there was no build to compare with. Point it at the `.ipa` from EAS and it compares every purpose string in the build with the project:

```bash
keelmark check --ipa path/to/Inkly.ipa
```

It would not have caught Inkly's original camera string. "For taking photos" has a few words more than the pattern allows, and whether a sentence explains a purpose well enough is a judgement, not a regex. The rule only catches strings that name the resource and nothing else, so I still read every purpose string next to Apple's examples before I submit.

`keelmark check` exits with `0` when it's ready, `1` when a blocker is open and `2` when the run itself failed, so it can stop a release job before the upload step:

```yaml
- name: Install Keelmark
  run: |
    curl -fsSL https://keelmark.dev/install.sh | KEELMARK_NO_MODIFY_PATH=1 sh
    echo "$HOME/.keelmark/bin" >> "$GITHUB_PATH"
- name: Check the release
  run: keelmark check --ci
```

What it doesn't do yet is the rest of this post. Prices, privacy labels, the store listing and a comparison with your last approved build are on the roadmap, not in the CLI. Today it compares your project with the build you're about to upload, for purpose strings and Android permissions, and that's all I'll claim for it.

## What I compare before I submit

This is the list I go through now, in this order:

- **Purpose strings in the built Info.plist, not app.json:** one sentence per permission that names the feature and gives an example, and none for permissions the app doesn't use.
- **When the app asks:** on the tap that needs the permission, with a way forward if the person says no.
- **The price, everywhere:** App Store Connect, the StoreKit file, the paywall and the review screenshot.
- **The privacy policy against the code:** what's stored, where, for how long, and what survives a reinstall.
- **The listing against the app:** every number and claim, on the App Store and on your own site.
- **The review notes against the build:** walk the steps on the build you're submitting, and update the external services list when you add an SDK.

The first item runs in CI. The rest is me with the build in one window and the text in the other. That's the part I want Keelmark to take over next.

## Try it

Keelmark is pre-alpha, and its rules come from rejections like the ones above. If you want to see it without pointing it at your own app, `keelmark check --demo` runs on a built-in sample with a planted problem. The code, the roadmap and the issues are on [GitHub](https://github.com/DustinDoan315/keelmark-cli), and install instructions for macOS, Linux and Windows are on [keelmark.dev](https://keelmark.dev).

If App Review has sent you something that a tool like this should catch, I'd like to hear about it: open an issue, or [get in touch](https://dustindoan.vercel.app/contact).
