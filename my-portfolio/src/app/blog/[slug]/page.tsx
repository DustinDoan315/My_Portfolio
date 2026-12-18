import { AppIcon } from '@/components/AppIcon';
import { Container } from '@/components/Container';
import { YouTubeEmbed } from '@/components/YouTubeEmbed';
import { getApp } from '@/content/apps';
import { site, youtube } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';
import { formatDate, getPost, posts } from '@/lib/posts';
import { MDXContent } from '@content-collections/mdx/react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    ...pageMetadata({
      title: post.title,
      description: post.description,
      path: `/blog/${post.slug}`,
      image: `/blog/${post.slug}/opengraph-image`,
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.updated,
      tags: post.tags,
    }),
    ...(post.draft && { robots: { index: false } }),
  };
}

/** Links inside posts: same-site links stay client-side, others open a new tab. */
const components = {
  a: ({ href = '', ...props }: React.ComponentProps<'a'>) =>
    href.startsWith('/') || href.startsWith('#') ? (
      <Link href={href} {...props} />
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props} />
    ),
  YouTube: YouTubeEmbed,
};

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const app = post.app ? getApp(post.app) : undefined;
  const url = `${site.url}/blog/${post.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date.toISOString(),
    dateModified: (post.updated ?? post.date).toISOString(),
    url,
    mainEntityOfPage: url,
    image: `${url}/opengraph-image`,
    keywords: post.tags.join(', '),
    author: { '@type': 'Person', name: site.name, url: site.url },
  };

  return (
    <Container className="pt-12 sm:pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="mx-auto max-w-2xl">
        <Link href="/blog" className="text-sm text-muted hover:text-fg">
          ← All posts
        </Link>
        {post.draft && (
          <p className="mt-6 rounded-xl border border-review/40 bg-review/10 px-4 py-3 text-sm">
            Draft: visible in development only.
          </p>
        )}
        <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <time dateTime={post.date.toISOString()}>
            {formatDate(post.date)}
          </time>
          <span aria-hidden>·</span>
          <span>{post.readingMinutes} min read</span>
          {post.tags.length > 0 && (
            <>
              <span aria-hidden>·</span>
              <span>{post.tags.map((t) => `#${t}`).join(' ')}</span>
            </>
          )}
        </p>

        {post.youtubeId && (
          <div className="mt-8">
            <YouTubeEmbed id={post.youtubeId} title={post.title} />
          </div>
        )}

        <div className="post-body mt-10">
          <MDXContent code={post.body} components={components} />
        </div>

        <footer className="mt-16 space-y-4 border-t border-line pt-8">
          {app && (
            <Link
              href={`/apps/${app.slug}`}
              className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-fg/20"
            >
              <AppIcon app={app} size={52} />
              <span className="min-w-0">
                <span className="block font-medium tracking-tight">
                  {app.name}: {app.subtitle}
                </span>
                <span className="block truncate text-sm text-muted">
                  {app.pitch}
                </span>
              </span>
            </Link>
          )}
          <p className="text-[15px] text-muted">
            I build apps like this on video too.{' '}
            <a
              href={youtube.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              Watch {youtube.name}
            </a>{' '}
            or follow the{' '}
            <a href="/blog/rss.xml" className="text-accent hover:underline">
              RSS feed
            </a>
            .
          </p>
        </footer>
      </article>
    </Container>
  );
}
