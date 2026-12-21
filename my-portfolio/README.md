# dustindoan.vercel.app

Personal site and app hub for Dustin Doan, an iOS & React Native developer.
Next.js 15 (App Router), Tailwind CSS, fully static.

```bash
yarn install
yarn dev       # http://localhost:3000
yarn build     # static build
yarn lint      # ESLint, no warnings allowed
```

## Editing content

All content lives in typed files in `src/content/`. No page code needs to change.

| File       | What                                                                      |
| ---------- | ------------------------------------------------------------------------- |
| `site.ts`  | Name, headline, email, socials, nav                                       |
| `apps.ts`  | Every app: status, version, App Store ID, icon, screenshots, privacy, FAQ |
| `oss.ts`   | Open-source repos and star counts                                         |
| `about.ts` | Story, principles, toolbox, work timeline                                 |
| `posts/`   | Blog posts as MDX files (see below)                                       |

Find remaining placeholders with `grep -rn "TODO(content)" src`.

### Writing a blog post

Run `yarn new-post "Running Vision OCR from a Swift Expo module"`. It creates
`src/content/posts/<slug>.mdx` as a draft with the front matter filled in. The
file name is the URL (`/blog/<slug>`). Front matter is type-checked at build
time:

```mdx
---
title: Running Vision OCR from a Swift Expo module
description: One or two sentences for the list, search results and share card.
date: 2026-12-18
tags: [Expo, Swift]
app: glimpsed # optional: links the post and the app page both ways
youtubeId: abc123 # optional: embeds the matching Dustin Builds video
apps: [sidestep] # optional: more apps the post covers
project: Keelmark # optional: a featured project from oss.ts, for its cover
cover: /blog/<slug>/cover.webp # optional: 1200×630 image in public/
coverAlt: What the cover shows # needed when the cover has text to read
draft: true # drafts show in `yarn dev` and Vercel previews only
---
```

Every post has a cover on the blog list and at the top of the post. Without
`cover`, one is generated from real assets: the app's icon and two of its
screenshots for `app`, a row of icons when `apps` lists several, the mark,
tagline and install line of `project` when there is no app, or the first tag
on a solid colour when there is neither. A post with none of those can get a
hand-built cover in `src/components/blog/covers.tsx`, keyed by its slug.
Covers use flat solid colours only: no gradients anywhere on the site.

Images and diagrams go in a `<Figure>`, which adds a caption and
click-to-zoom. Put image files in `public/blog/<slug>/`:

```mdx
<Figure
  src="/blog/<slug>/flow.png"
  alt="What it shows"
  width={1600}
  height={900}
  caption="One line about it."
/>

<Screenshots
  caption="Two portrait screenshots side by side"
  images={[
    { src: '/apps/glimpsed/1.webp', alt: '…' },
    { src: '/apps/glimpsed/3.webp', alt: '…' },
  ]}
/>

<Figure label="What the diagram shows, for screen readers" caption="…">
  <OcrBridgeDiagram />
</Figure>
```

Diagrams are React components in `src/components/diagrams/`, drawn with the
site's colours so they work in light and dark mode. Add one there and export it
from `index.ts` to use it in any post. Code blocks get a language label and a
copy button, and posts with four or more sections get an "On this page" list.

Code blocks are highlighted at build time in light and dark themes. Each post
gets its own share card, canonical URL, `BlogPosting` JSON-LD, a sitemap entry
and an item in `/blog/rss.xml`. The Blog link joins the header once two posts
are published; until then it is linked from the home page only. Each tag gets a
page under `/blog/tags`.

To publish, set `draft: false`, commit and push to `main`; Vercel deploys it.
Push a branch instead to check a draft on its Vercel preview first. Without a
laptop, add the file on GitHub with **Add file → Create new file** in
`my-portfolio/src/content/posts` and commit to `main`.

### Share cards and canonical URLs

Build page metadata with `pageMetadata()` from `src/lib/metadata.ts`, not a raw
`metadata` object. It sets the canonical URL, a full Open Graph block and the
share image. The site URL comes from `NEXT_PUBLIC_SITE_URL` (falls back to
`https://dustindoan.vercel.app`), so moving to a custom domain is one
environment variable.

### Adding real app assets

1. Put files in `public/apps/<slug>/` (1024px unmasked `icon.png` and `.webp` screenshots).
2. In `apps.ts`, set `icon`, `screenshots` and `appStoreId`.
3. The icon, App Store button, Smart App Banner, OG card and JSON-LD update automatically.

### App Store Connect URLs

Each app has a Support URL and a Privacy Policy URL:

- `https://dustindoan.vercel.app/apps/<slug>/support`
- `https://dustindoan.vercel.app/apps/<slug>/privacy`

Privacy pages show a "Draft" notice, hide data claims and stay `noindex` until
`privacy.reviewed` is set to `true` for that app.
