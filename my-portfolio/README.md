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
draft: true # drafts show in `yarn dev` and Vercel previews only
---
```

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
