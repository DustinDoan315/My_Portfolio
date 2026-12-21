---
title: 'Making YouTube videos in code: the Remotion pipeline behind Dustin Builds'
published: false
description: 'How I make Dustin Builds videos with Remotion and Claude Code. A video is two JSON files, the timing comes from the words or my voice, every frame gets checked as a still before the render, and a hook stops a placeholder from reaching YouTube.'
tags: remotion, react, ffmpeg, youtube
cover_image: https://dustindoan.vercel.app/blog/remotion-video-pipeline/opengraph-image
canonical_url: https://dustindoan.vercel.app/blog/remotion-video-pipeline
---

The videos for [Dustin Builds](https://www.youtube.com/@dustinbuildsdev), my YouTube channel about building apps with AI coding tools, come out of a pipeline with no video editor in it. There is no timeline to drag clips on. A video is a folder with two JSON files in it, Remotion turns them into an mp4, and Claude Code edits the video by changing those files.

The whole setup is open source as [video-pipeline-skills](https://github.com/DustinDoan315/video-pipeline-skills), a Claude Code plugin with 14 skills and a Remotion template. Its README sums it up in one line I'd still stand by: _"Built from 20 videos that failed, so yours don't have to."_ This post is about the template and the checks around it, at version 0.4.0 from November 7, 2026.

```bash
/plugin marketplace add DustinDoan315/video-pipeline-skills
/plugin install video-pipeline@dustin-builds
```

After that, you ask Claude Code to "make a video about ..." and the `make-video` skill walks through 13 steps in order: what fits the channel, titles and thumbnails, the brief, the script, the assets, the scenes, the timing, a check of every frame, music, the render, the upload details, Shorts, and a review a week and a month after publishing.

## A video is two JSON files

Remotion lets you write video as React components, rendered frame by frame. I didn't want to write a new component for every video, though, and I didn't want Claude Code editing JSX scene by scene. So the template has one composition, and everything that changes between videos lives in data.

`src/data/script.json` holds the video as a list of **takes**. A take is one short section with a chapter name and a few captions. Visuals, memes and stickers hang off a caption by its index, and a visual stays on screen until the next one starts. This is the first take of the example video that ships with the template:

```json
{
  "id": "01-hook",
  "chapter": "What you'll get",
  "captions": [
    "By the end, you can turn a data file into a video scene.",
    "No timeline. No dragging clips at 2 AM.",
    "Three steps: brief, scene, check."
  ],
  "visuals": {
    "0": { "kind": "title", "text": "Data file → video", "sub": "in three steps" },
    "2": { "kind": "steps", "items": ["Brief", "Scene", "Check"] }
  },
  "memes": {
    "1": {
      "kind": "expect",
      "left": { "label": "Before", "e": "😵‍💫", "text": "timeline at 2 AM" },
      "right": { "label": "Now", "e": "😎", "text": "typing at Claude" }
    }
  }
}
```

There are 13 kinds of visual: `title`, `big`, `steps`, `check`, `cards`, `stat`, `bars`, `curve`, `code`, `terminal`, `cmd`, `image` and `clip`. The skill that builds scenes says to build around the real thing first, a screen recording (`clip`) or real output (`code`, `terminal`), and to use the cards only to land a number or a warning the screen wouldn't make obvious. When a scene needs something the kinds can't express, a hand-written component goes in `src/custom.tsx`, keyed by take id, and replaces that take's visuals.

The second file, `src/data/video.json`, holds every number in the video. A chart doesn't contain a value. It contains a path:

```json
{ "kind": "bars", "items": [
  { "label": "Shorts", "value": "$example.views" },
  { "label": "Long-form", "value": "$example.otherViews" }
]}
```

That split is the most important rule in the plugin. The `make-video` skill says every number on screen comes from `video.json`, and the example brief puts it in one line: _"Never invent a number. If a fact is missing, stop and ask."_ When Claude Code writes a script, it can't put a figure on screen without putting it in `video.json` first, where I can see it and check where it came from.

![script.json and video.json go into npm run collect, which fails on a bad caption index, a missing file or a missing number. Then remotion render writes out/raw.mp4 with one Series.Sequence per take, and ffmpeg normalizes the loudness to -16 LUFS without re-encoding the picture, giving out/video.mp4.](https://dustindoan.vercel.app/blog/remotion-video-pipeline/diagrams/1.png)

*Every render starts with a check of the data, and ends with the loudness fixed.*

Before Remotion sees anything, `npm run collect` walks the script and refuses to continue on any mistake it can find: a duplicate take id, a visual pinned to caption 4 of a take that has 3, an unknown kind, a `$path` that isn't in `video.json`, a code file or an image that doesn't exist, a missing voice file. It also copies the Twemoji images the memes use into `public/` and bundles the code files into one JSON file. The preview, QA and render scripts all run it first, so a broken script fails in a second with a list, not halfway through a render.

## The words set the timing

I never type a scene length. In `src/timing-core.mjs`, a caption lasts as long as it takes to read:

```js
export const FPS = 30;
const LEAD = 0.5; // s before the first caption
const TAIL = 0.8; // s after the last caption

// Reading time: about 3 words per second, never under 2.5 s.
export const readSec = (text) => Math.max(2.5, text.split(/\s+/).length / 3 + 0.8);
```

So the hook take above lays itself out like this:

![Take 01-hook at 30 frames a second: a 15-frame lead, caption 1 with 13 words for 154 frames, caption 2 with 8 words for 104 frames, caption 3 with 5 words for 75 frames, and a 24-frame tail. 372 frames in all, 12.4 seconds.](https://dustindoan.vercel.app/blog/remotion-video-pipeline/diagrams/2.png)

*Reword a caption and its take re-times. Everything after it moves.*

That's **text mode**, and the skill uses it for drafts and caption-only Shorts. Long videos use **voice mode**: I record one file per take, `public/vo/<take id>.wav`, and each take lasts as long as its recording. Remotion's `calculateMetadata` reads the files before the render starts, so the video's length comes from my voice:

```tsx
calculateMetadata={async () => {
  // Voice mode: each take's audio file sets its length. Text mode: reading time does.
  const voiceSec = script.timing === 'voice'
    ? Object.fromEntries(await Promise.all(script.takes.map(async (t) => {
      const {durationInSeconds} = await parseMedia({src: staticFile(`vo/${t.id}.wav`), fields: {durationInSeconds: true}});
      return [t.id, durationInSeconds ?? 0];
    })))
    : null;
  const takes = computeTakes(S, voiceSec);
  return {durationInFrames: takes.reduce((a, t) => a + t.frames, 0), props: {voiceSec}};
}}
```

Re-record one take and only that take changes length. In voice mode the captions share the take's time in proportion to their reading time, which is close but not exact.

The detail I care most about is that this function lives in one plain `.mjs` file. The Remotion project imports it, and so do the Node scripts that make the QA stills and the YouTube chapters. They can't disagree about when a caption starts, because they all ask the same function.

![Text mode uses caption length, voice mode uses the length of each take's wav file. Both go into computeTakes in src/timing-core.mjs. Three readers use its result: Root.tsx sets the video's length for the render, qa-sheets.mjs takes a still 8 frames before each caption ends, and chapters.mjs writes a m:ss line at the first take of each chapter.](https://dustindoan.vercel.app/blog/remotion-video-pipeline/diagrams/3.png)

*One timing function, so the render, the stills and the chapter list can't drift apart.*

## Captions that follow the voice

Proportional captions drift on a long take. For exact starts, a take can carry `cueAt`, one start time in seconds per caption. The skill's first way to find them is to list the pauses in the recording with ffmpeg and start each caption 0.15 s before the speech that follows a pause.

The second way gives word-synced captions, where each word lights up as I say it. Whisper transcribes each take with word timestamps, and `scripts/align-words.py` matches the spoken words to the caption words. They don't always match. I write "4.8" in a caption and say "four point eight", or write "/model" and say "slash model". So it lines them up with Python's `difflib`, not by position:

```python
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if op == "equal":
        for k in range(i2 - i1):
            at[i1 + k] = spoken[j1 + k][1]
    elif op == "replace":
        # spread the replaced spoken words over the caption words, in order
        for k in range(i2 - i1):
            at[i1 + k] = spoken[j1 + (k * (j2 - j1)) // (i2 - i1)][1]
```

Caption words that were never spoken borrow the time of the word before them, and times are never allowed to go backwards. The result is written back into `script.json` as `wordAt` and `cueAt`, and `collect` checks there is exactly one time per caption word, so editing a caption without re-running the alignment fails loudly. The file's header also records one lesson the hard way: transcribe one wav per call, because passing several to one Whisper call once wrote the wrong transcript under a take's name.

## Check stills before the render

A full render takes long enough that I don't want to find a sticker covering the code in it. `npm run qa` bundles the project once, then renders one still per caption, 8 frames before that caption ends, when its visual has fully arrived. ffmpeg tiles each take's stills into one contact sheet:

```js
t.cues.forEach((c, i) => execFileSync("npx", ["remotion", "still", "out/bundle", "Video",
  `out/qa/${t.id}-${String(i).padStart(2, "0")}.png`,
  `--frame=${from + c.from + c.dur - 8}`, "--scale=0.5"], { cwd: root, stdio: "ignore" }));
```

The `scene-qa` skill gives Claude Code a list for every still: text inside its card, stickers off the main visual and the caption band, the caption matching the visual above it, no blank frame (usually a visual index that's off by one), numbers matching `video.json`, and no key, token, email or private repo name in a screen recording. Then a list for the sheet as a whole: the first still shows the result the title promised, not a logo or a greeting, and four stills in a row that look the same mean the picture stands still while the words move on.

It ends with a line I like, because it's the rule I'd otherwise skip: _"A sheet you did not open does not count as checked."_ Stills can't judge pacing or sound, and Claude Code can't hear the audio, so the skill says so and asks me to watch the render once at normal speed, and the first 15 seconds on a phone with the sound off.

## Shorts from the same project

The same template renders vertical video. Setting `"format": "short"` in `script.json` switches the composition to 1080 × 1920, and `src/layout.ts` moves the captions out of the parts of the screen YouTube covers on a Short:

```ts
// Shorts keep captions inside x 60-880 and above y ~1440: YouTube draws its buttons in the right ~200 px
// and the title, channel and related-video link over the bottom ~400-480 px.
export const IS_SHORT = (S as {format?: string}).format === 'short';
export const W = IS_SHORT ? 1080 : 1920;
export const H = IS_SHORT ? 1920 : 1080;
```

Sticker positions are still written for 16:9 and mapped into the vertical frame, so a take doesn't need two sets of coordinates. To cut a Short from a finished long video, `npm run short -- ../short-hook 01-hook` copies the project, keeps only the chosen takes, sets the vertical format, and removes every subscribe meme except one on the last take. It warns at 60 seconds and again at 3 minutes, where YouTube stops treating the upload as a Short. The `shorts-from-long` skill then has Claude Code rewrite the first caption as a hook of 7 words or fewer and point the end at the long video.

## Sound I can use

Two scripts handle audio. `make-music.py` generates an original lo-fi loop at 84 BPM from sine waves and filtered noise (Cmaj7, Am7, Fmaj7 and G6 chords, bass, a plucked melody, kick, snare and hat) with a fixed random seed, so there are no samples for YouTube's Content ID to match. A shell script stretches it to the video's length, filters and fades it.

The last step of every render normalizes the loudness for YouTube without touching the picture:

```sh
ffmpeg -v error -y -i "$1" -c:v copy -af "loudnorm=I=-16:TP=-1.5:LRA=11" -c:a aac -b:a 192k "$2"
ffmpeg -v info -i "$2" -af ebur128 -f null - 2>&1 | grep -E " I:" | tail -1
```

The second line prints the measured loudness, and the skill asks Claude Code to report that number, since it can't listen to the result.

## The check that stops a placeholder

This is the part of the plugin that came from a real mistake. The repo keeps the description of one of my published videos, about Codex and Claude Code usage limits, in `examples/old-usage-limits.json`. Its last line says the test was _"one task, one repo, `{{N}}` runs per setup"_. A template variable went out in a published description. The check below would have stopped it.

Now `prepublish-check.mjs` does. Given a `publish.json` with the title, description, tags, the topic's keywords and any lines that must appear (like a music or emoji credit), it fails on:

- placeholders: `{{...}}`, `[paste ...]`, TODO and TBD
- an empty description, a title over 100 characters, a hashtag in the title
- chapters that don't start at 0:00, fewer than 3, or less than 10 seconds apart
- a required credit line missing from the description
- tags that contain none of the topic's keywords, or tags over 500 characters in total

The template's example video shows the failure it reports for that placeholder, in a terminal scene:

```bash
$ node scripts/prepublish-check.mjs publish.json
FAIL pre-publish check
  - description: placeholder "{{N}}"
exit 2
```

Running it by hand is easy to forget, so the plugin also installs it as a Claude Code `PreToolUse` hook on the tool that sets a video's metadata through vidIQ:

```json
{
  "PreToolUse": [{
    "matcher": "mcp__.*vidiq_update_video",
    "hooks": [{
      "type": "command",
      "command": "node \"${CLAUDE_PLUGIN_ROOT}/skills/prepublish-check/scripts/prepublish-check.mjs\""
    }]
  }]
}
```

![Claude Code calls vidiq_update_video with the title, description and tags. Before it runs, the PreToolUse hook runs prepublish-check.mjs, which reads the call on stdin and publish.json from the folder. Exit 2 blocks the call on any placeholder, bad chapter, off-topic tag or missing credit; exit 0 lets it through.](https://dustindoan.vercel.app/blog/remotion-video-pipeline/diagrams/4.png)

*The same check, run on the tool call itself, so it can't be skipped by accident.*

Only exit code 2 blocks a hook call, so the script exits 2 on a failed check and also when it crashes, for example when `publish.json` is missing. A check that can't run counts as a failure, not a pass.

## Rules written for Claude, not only code

Half of the plugin isn't code. The skills are instructions Claude Code loads at each step, and they hold the decisions I don't want to make again for every video: show the result in the first 5 seconds, no logo or greeting before it, write "you" and not "I", one subscribe ask at most after the first payoff, and if a line claims "I tested it", it has to be true.

One rule exists because of how templates and YouTube interact. YouTube's monetization policy says that since July 15, 2025, it doesn't monetize templated videos or scrolling text with little narration, and a template-driven pipeline could drift there. So the skills push the other way: long videos use my recorded voice, scenes are built around real screen recordings, and the structure changes with the kind of video (a how-to, a build, an A vs B test, a fix), because videos that feel the same in a row count as templated too. Each claim like that is in `references/youtube-2026.md` with its source and a label for how solid it is: official, data from a study, or just what creators agree on.

## What it doesn't do

- **The hook only covers vidIQ.** Metadata set any other way isn't checked unless I run the script myself.
- **Voice-mode captions are proportional by default.** They're only word-synced after the Whisper alignment step.
- **Claude Code can't hear or watch the result.** Every step that depends on sound or pacing ends with a request for me to listen or watch, and the skills say so instead of guessing.
- **A Mac quirk.** On macOS, renders can fail with "Target closed" when the project sits inside `~/Documents`, because Remotion's headless Chrome can't run from there. The `remotion-scene-kit` skill and a comment in `remotion.config.ts` describe copying the browser out and pointing `REMOTION_CHROME` at it.

## Takeaways

If you want to make videos in code, these are the parts I'd keep:

- **Put the video in data, not components.** One composition and a JSON script means Claude Code edits a list of takes, and a script can be checked before anything renders.
- **Keep numbers in their own file.** A figure on screen should point at a source, never be typed into a scene.
- **Let the words or the voice set the timing,** and share that one timing function with every script that needs it.
- **Check stills, then render.** One still per caption on a contact sheet catches most layout mistakes in seconds.
- **Guard the last step with a hook.** The mistake that reaches viewers is usually in the metadata, not the video.

The plugin needs Node 22 or later, ffmpeg and Python 3. It's [MIT licensed on GitHub](https://github.com/DustinDoan315/video-pipeline-skills), and the template is a normal Remotion project you can copy without the skills.
