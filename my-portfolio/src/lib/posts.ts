import { allPosts, type Post } from 'content-collections';

export type { Post };

const showDrafts = process.env.NODE_ENV !== 'production';

/** Published posts, newest first. Drafts appear in `yarn dev` only. */
export const posts: Post[] = allPosts
  .filter((p) => showDrafts || !p.draft)
  .sort((a, b) => b.date.getTime() - a.date.getTime());

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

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
