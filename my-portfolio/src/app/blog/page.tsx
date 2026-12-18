import { FeaturedPostCard, PostGrid } from '@/components/blog/PostCard';
import { Container } from '@/components/Container';
import { TagList } from '@/components/TagList';
import { site, youtube } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';
import { allTags, posts } from '@/lib/posts';
import { Rss } from 'lucide-react';
import Link from 'next/link';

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
  const [latest, ...rest] = posts;
  const tags = allTags();

  return (
    <Container className="pt-16 sm:pt-20">
      <header className="flex flex-col gap-6 border-b border-line pb-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
            Blog
          </p>
          <h1 className="text-display">Notes from the workbench</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            How my apps are built, what App Review taught me, and the tools I
            make along the way. Most posts pair with a video on{' '}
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
        </div>
        <div className="flex shrink-0 gap-2 text-sm">
          {tags.length > 0 && (
            <Link
              href="/blog/tags"
              className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-muted transition-colors hover:border-fg/20 hover:text-fg"
            >
              Topics
            </Link>
          )}
          <a
            href="/blog/rss.xml"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-muted transition-colors hover:border-fg/20 hover:text-fg"
          >
            <Rss className="h-4 w-4" aria-hidden />
            RSS
          </a>
        </div>
      </header>

      {latest ? (
        <>
          <section aria-label="Latest post" className="mt-12">
            <FeaturedPostCard post={latest} />
          </section>

          {rest.length > 0 && (
            <section aria-labelledby="more-posts" className="mt-20">
              <h2
                id="more-posts"
                className="mb-6 text-sm font-medium uppercase tracking-[0.14em] text-muted"
              >
                More posts
              </h2>
              <PostGrid posts={rest} />
            </section>
          )}

          {tags.length > 0 && (
            <section
              aria-labelledby="topics"
              className="mt-20 rounded-3xl border border-line bg-surface px-6 py-7"
            >
              <h2 id="topics" className="font-semibold tracking-tight">
                Browse by topic
              </h2>
              <TagList tags={tags} className="mt-4" />
            </section>
          )}
        </>
      ) : (
        <p className="mt-10 rounded-2xl border border-dashed border-line px-6 py-10 text-center text-muted">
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
    </Container>
  );
}
