import { allPosts, type Post } from 'content-collections';

export type { Post };

/**
 * Drafts show in `yarn dev` and on Vercel preview deployments (marked
 * noindex there), never on the live site.
 */
const showDrafts =
  process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'preview';

/** Posts to show, newest first. */
export const posts: Post[] = allPosts
  .filter((p) => showDrafts || !p.draft)
  .sort((a, b) => b.date.getTime() - a.date.getTime());

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

export const tagSlug = (tag: string) =>
  tag
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Every tag in use, with how many posts carry it, most used first. */
export const allTags = (list: Post[] = posts) => {
  const counts = new Map<string, { tag: string; count: number }>();
  for (const p of list) {
    for (const tag of p.tags) {
      const slug = tagSlug(tag);
      const entry = counts.get(slug) ?? { tag, count: 0 };
      entry.count += 1;
      counts.set(slug, entry);
    }
  }
  return [...counts.entries()]
    .map(([slug, v]) => ({ slug, ...v }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
};

export const postsForTag = (slug: string) =>
  posts.filter((p) => p.tags.some((t) => tagSlug(t) === slug));

export const postsForApp = (appSlug: string) =>
  posts.filter((p) => p.app === appSlug);

/**
 * The blog joins the header nav once it has two real posts, so the nav never
 * points at an empty page. Until then it is linked from the home page only.
 */
export const showBlogInNav = allPosts.filter((p) => !p.draft).length >= 2;

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

/** The posts just before and after this one in the list, for the post footer. */
export const neighbours = (slug: string) => {
  const i = posts.findIndex((p) => p.slug === slug);
  return {
    newer: i > 0 ? posts[i - 1] : undefined,
    older: i >= 0 && i < posts.length - 1 ? posts[i + 1] : undefined,
  };
};
