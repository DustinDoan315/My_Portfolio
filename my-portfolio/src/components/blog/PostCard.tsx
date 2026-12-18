import { formatDate, type Post } from '@/lib/posts';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { PostCover } from './PostCover';

function Meta({ post }: { post: Post }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
      <time dateTime={post.date.toISOString()}>{formatDate(post.date)}</time>
      <span aria-hidden>·</span>
      <span>{post.readingMinutes} min read</span>
      {post.draft && (
        <span className="rounded bg-review/15 px-1.5 py-0.5 text-[11px] font-medium text-fg">
          Draft
        </span>
      )}
    </p>
  );
}

function Tags({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <p className="font-mono text-xs text-muted">
      {tags
        .slice(0, 3)
        .map((t) => `#${t}`)
        .join('  ')}
    </p>
  );
}

const coverFrame =
  'overflow-hidden rounded-2xl ring-1 ring-line transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_18px_40px_-20px_rgb(0_0_0/0.35)]';

/** A post in a grid: cover, date and reading time, title, summary. */
export function PostCard({ post }: { post: Post }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col gap-4 rounded-2xl"
    >
      <PostCover
        post={post}
        className={coverFrame}
        sizes="(min-width: 1024px) 480px, (min-width: 640px) 50vw, 100vw"
      />
      <div className="flex flex-1 flex-col gap-2 px-1">
        <Meta post={post} />
        <h3 className="text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-accent">
          {post.title}
        </h3>
        <p className="line-clamp-3 text-[15px] leading-relaxed text-muted">
          {post.description}
        </p>
        <div className="mt-auto pt-1">
          <Tags tags={post.tags} />
        </div>
      </div>
    </Link>
  );
}

/** The newest post, large: cover on the left, text on the right. */
export function FeaturedPostCard({ post }: { post: Post }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group grid items-center gap-6 rounded-3xl md:grid-cols-[1.35fr_1fr] md:gap-10"
    >
      <PostCover
        post={post}
        priority
        className={`${coverFrame} rounded-3xl`}
        sizes="(min-width: 1024px) 620px, 100vw"
      />
      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
          Latest
        </p>
        <h2 className="text-2xl font-bold leading-tight tracking-tight transition-colors group-hover:text-accent sm:text-3xl">
          {post.title}
        </h2>
        <p className="text-[15px] leading-relaxed text-muted sm:text-base">
          {post.description}
        </p>
        <Meta post={post} />
        <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-fg">
          Read the post
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </span>
      </div>
    </Link>
  );
}

/** Posts as cards. `columns` sets the widest layout. */
export function PostGrid({
  posts,
  columns = 2,
}: {
  posts: Post[];
  columns?: 2 | 3;
}) {
  return (
    <ul
      className={`grid gap-x-6 gap-y-10 sm:grid-cols-2 ${
        columns === 3 ? 'lg:grid-cols-3' : ''
      }`}
    >
      {posts.map((post) => (
        <li key={post.slug}>
          <PostCard post={post} />
        </li>
      ))}
    </ul>
  );
}
