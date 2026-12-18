#!/usr/bin/env node
// Usage: yarn new-post "My post title"
// Creates src/content/posts/<slug>.mdx as a draft with today's date (URL: /blog/<slug>).
import { existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const title = process.argv.slice(2).join(' ').trim();
if (!title) {
  console.error('Usage: yarn new-post "My post title"');
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/đ/g, 'd')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

const file = path.join('src/content/posts', `${slug}.mdx`);
if (existsSync(file)) {
  console.error(`${file} already exists.`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const quoted = JSON.stringify(title);

writeFileSync(
  file,
  `---
title: ${quoted}
description: One or two sentences for the post list, search results and share cards.
date: ${today}
tags: []
# app: glimpsed          # optional: links the post and the app page both ways
# youtubeId: dQw4w9WgXcQ # optional: embeds the matching Dustin Builds video
# apps: [sidestep]       # optional: more apps the post covers; their icons go on the cover
# cover: /blog/${slug}/cover.webp # optional: 1200×630 image in public/; without it the cover is generated from the app
# coverAlt: What the cover shows
draft: true
---

Write the post here. Markdown works, and so does JSX like \`<YouTube id="VIDEO_ID" title="Video title" />\`.

Images and diagrams go in a figure, which adds a caption and click-to-zoom.
Put image files in \`public/blog/${slug}/\`:

<Figure src="/blog/${slug}/flow.png" alt="What the image shows" width={1600} height={900} caption="One line about it." />

\`\`\`swift
print("Code blocks are highlighted.")
\`\`\`
`
);

console.log(`Created ${file}`);
console.log('Run `yarn dev` and open http://localhost:3000 to see it.');
console.log(
  'Set `draft: false` when it is ready, then commit and push to publish.'
);
