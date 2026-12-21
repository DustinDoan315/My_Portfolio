import { defineCollection, defineConfig } from '@content-collections/core';
import { compileMDX } from '@content-collections/mdx';
import rehypePrettyCode from 'rehype-pretty-code';
import { z } from 'zod';
import { slugify } from './src/lib/slug';

/** Level-2 headings outside code fences, for the post's table of contents. */
function headingsOf(markdown: string) {
  const headings: { id: string; text: string }[] = [];
  let inFence = false;
  for (const line of markdown.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const match = !inFence && /^##\s+(.+?)\s*$/.exec(line);
    if (match) {
      const text = match[1].replace(/[`*_]/g, '');
      headings.push({ id: slugify(text), text });
    }
  }
  return headings;
}

/**
 * Blog posts live in src/content/posts/<slug>.mdx. The file name is the slug.
 * Posts with `draft: true` show in `yarn dev` only.
 */
const posts = defineCollection({
  name: 'posts',
  directory: 'src/content/posts',
  include: '**/*.mdx',
  schema: z.object({
    title: z.string(),
    /** One or two sentences. Used for the list, meta description and RSS. */
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    /** Slug from src/content/apps.ts. The post shows on that app's page. */
    app: z.string().optional(),
    /** Other app slugs the post covers. Their icons go on the generated cover. */
    apps: z.array(z.string()).default([]),
    /**
     * Name of a featured project in src/content/oss.ts, such as Keelmark.
     * Without an `app`, its mark, tagline and install line make the cover.
     */
    project: z.string().optional(),
    /**
     * Cover image under /public, e.g. /blog/<slug>/cover.webp (1200×630 works
     * best). Without one, the post gets a generated cover from its app.
     */
    cover: z.string().optional(),
    /** Alt text for `cover`. Required when the cover shows something to read. */
    coverAlt: z.string().optional(),
    /** YouTube video id of the matching Dustin Builds video. */
    youtubeId: z.string().optional(),
    draft: z.boolean().default(false),
    content: z.string(),
  }),
  transform: async (doc, context) => {
    const body = await compileMDX(context, doc, {
      rehypePlugins: [
        [
          rehypePrettyCode,
          {
            theme: { light: 'github-light', dark: 'github-dark-dimmed' },
            keepBackground: false,
          },
        ],
      ],
    });
    const words = doc.content.trim().split(/\s+/).length;
    return {
      ...doc,
      slug: doc._meta.path,
      body,
      headings: headingsOf(doc.content),
      readingMinutes: Math.max(1, Math.round(words / 220)),
    };
  },
});

export default defineConfig({ content: [posts] });
