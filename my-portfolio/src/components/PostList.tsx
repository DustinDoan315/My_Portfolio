import { formatDate, type Post } from '@/lib/posts';
import Link from 'next/link';

export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link
            href={`/blog/${post.slug}`}
            className="group flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:gap-8"
          >
            <time
              dateTime={post.date.toISOString()}
              className="w-32 shrink-0 font-mono text-sm text-muted"
            >
              {formatDate(post.date)}
            </time>
            <span className="min-w-0">
              <span className="block font-semibold tracking-tight group-hover:text-accent">
                {post.title}
                {post.draft && (
                  <span className="ml-2 rounded bg-review/15 px-1.5 py-0.5 align-middle text-[11px] font-medium text-fg">
                    Draft
                  </span>
                )}
              </span>
              <span className="mt-1 block text-[15px] leading-relaxed text-muted">
                {post.description}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
