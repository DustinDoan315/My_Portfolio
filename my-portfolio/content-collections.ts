import { defineCollection, defineConfig } from '@content-collections/core';
import { compileMDX } from '@content-collections/mdx';
import rehypePrettyCode from 'rehype-pretty-code';
import { z } from 'zod';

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
      readingMinutes: Math.max(1, Math.round(words / 220)),
    };
  },
});

export default defineConfig({ content: [posts] });
