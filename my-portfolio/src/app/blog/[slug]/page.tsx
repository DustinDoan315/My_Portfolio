import { AppIcon } from '@/components/AppIcon';
import { Container } from '@/components/Container';
import { TagList } from '@/components/TagList';
import { YouTubeEmbed } from '@/components/YouTubeEmbed';
import { PostCard } from '@/components/blog/PostCard';
import { PostCover, coverApps } from '@/components/blog/PostCover';
import { ReadingProgress, Toc } from '@/components/blog/Toc';
import { postComponents } from '@/components/mdx/components';
import { getApp } from '@/content/apps';
import { site, youtube } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';
import { formatDate, getPost, neighbours, posts } from '@/lib/posts';
import { MDXContent } from '@content-collections/mdx/react';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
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

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const app = post.app ? getApp(post.app) : undefined;
  const apps = coverApps(post);
  const url = `${site.url}/blog/${post.slug}`;
  const { newer, older } = neighbours(post.slug);
  const hasToc = post.headings.length >= 4;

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
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article>
        <Container className="pt-10 sm:pt-14">
          <header className="mx-auto max-w-3xl">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              All posts
            </Link>
            {post.draft && (
              <p className="mt-6 rounded-xl border border-review/40 bg-review/10 px-4 py-3 text-sm">
                Draft: visible in development and preview deployments only.
              </p>
            )}
            <p className="mt-8 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[13px] text-accent">
              {post.tags.map((t) => (
                <span key={t}>#{t}</span>
              ))}
            </p>
            <h1 className="mt-3 text-balance text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-5 text-pretty text-lg leading-relaxed text-muted sm:text-xl">
              {post.description}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm">
              <span className="flex items-center gap-3">
                <Image
                  src={site.avatar}
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full object-cover ring-1 ring-line"
                />
                <span className="leading-tight">
                  <span className="block font-medium">{site.name}</span>
                  <span className="block text-muted">
                    <time dateTime={post.date.toISOString()}>
                      {formatDate(post.date)}
                    </time>
                    <span aria-hidden> · </span>
                    {post.readingMinutes} min read
                  </span>
                </span>
              </span>
              {apps.length > 0 && (
                <span className="flex flex-wrap gap-2 sm:ml-auto">
                  {apps.map((a) => (
                    <Link
                      key={a.slug}
                      href={`/apps/${a.slug}`}
                      className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3 text-[13px] transition-colors hover:border-fg/25"
                    >
                      <AppIcon app={a} size={22} />
                      {a.name}
                    </Link>
                  ))}
                </span>
              )}
            </div>
          </header>

          <div className="mx-auto mt-10 max-w-5xl">
            {post.youtubeId ? (
              <YouTubeEmbed id={post.youtubeId} title={post.title} />
            ) : (
              <PostCover
                post={post}
                priority
                sizes="(min-width: 1024px) 1024px, 100vw"
                className="rounded-2xl ring-1 ring-line sm:rounded-3xl"
              />
            )}
          </div>
        </Container>

        <Container className="mt-12 sm:mt-14">
          <div
            className={
              hasToc
                ? 'mx-auto max-w-5xl lg:grid lg:grid-cols-[minmax(0,46rem)_13rem] lg:justify-between lg:gap-10'
                : 'mx-auto max-w-3xl'
            }
          >
            <div className="min-w-0">
              {hasToc && (
                <details className="toc-mobile mb-10 rounded-2xl border border-line bg-surface lg:hidden">
                  <summary className="cursor-pointer select-none px-5 py-3.5 text-sm font-medium">
                    On this page
                    <span className="ml-1.5 text-muted">
                      ({post.headings.length} sections)
                    </span>
                  </summary>
                  <ol className="space-y-1.5 border-t border-line px-5 py-4 text-[15px]">
                    {post.headings.map((h) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className="text-muted hover:text-fg"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </details>
              )}
              <div className="post-body">
                <MDXContent code={post.body} components={postComponents} />
              </div>
            </div>
            {hasToc && (
              <aside className="hidden lg:block">
                <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pb-6">
                  <Toc headings={post.headings} />
                </div>
              </aside>
            )}
          </div>
        </Container>

        <Container className="mt-16">
          <footer className="mx-auto max-w-3xl space-y-6 border-t border-line pt-8">
            <TagList tags={post.tags.map((tag) => ({ tag }))} />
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
          {(newer || older) && (
            <nav aria-label="More posts" className="mx-auto mt-14 max-w-5xl">
              <h2 className="mb-6 text-lg font-semibold tracking-tight">
                Keep reading
              </h2>
              <div className="grid gap-8 sm:grid-cols-2">
                {[newer, older].map((p) =>
                  p ? <PostCard key={p.slug} post={p} /> : null
                )}
              </div>
            </nav>
          )}
        </Container>
      </article>
    </>
  );
}
