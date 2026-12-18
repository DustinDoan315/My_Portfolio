import { Container } from '@/components/Container';
import { PostList } from '@/components/PostList';
import { TagList } from '@/components/TagList';
import { site, youtube } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';
import { allTags, posts } from '@/lib/posts';
import { Rss } from 'lucide-react';

export const metadata = {
  ...pageMetadata({
    title: 'Blog',
    description: `Notes from building and shipping iOS apps by ${site.name}: Swift, React Native, Expo, on-device AI and App Review.`,
    path: '/blog',
  }),
  alternates: {
    canonical: '/blog',
    types: { 'application/rss+xml': `${site.url}/blog/rss.xml` },
  },
  // An empty list page is not worth indexing.
  ...(posts.length === 0 && { robots: { index: false } }),
};

export default function BlogPage() {
  return (
    <Container className="pt-16 sm:pt-20">
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
        Blog
      </p>
      <h1 className="text-display">Notes from the workbench</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">
        How my apps are built, what App Review taught me, and the tools I make
        along the way. Most posts pair with a video on{' '}
        <a
          href={youtube.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:underline"
        >
          {youtube.name}
        </a>
        .
      </p>
      <a
        href="/blog/rss.xml"
        className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
      >
        <Rss className="h-4 w-4" aria-hidden />
        RSS feed
      </a>

      <TagList tags={allTags()} className="mt-10" />

      <div className="mt-10">
        {posts.length > 0 ? (
          <PostList posts={posts} />
        ) : (
          <p className="rounded-2xl border border-dashed border-line px-6 py-10 text-center text-muted">
            The first posts are on the way. Until then,{' '}
            <a
              href={youtube.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              watch {youtube.name}
            </a>
            .
          </p>
        )}
      </div>
    </Container>
  );
}
