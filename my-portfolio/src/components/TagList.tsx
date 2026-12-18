import { tagSlug } from '@/lib/posts';
import Link from 'next/link';

export function TagList({
  tags,
  className = '',
}: {
  tags: { tag: string; count?: number }[];
  className?: string;
}) {
  if (tags.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {tags.map(({ tag, count }) => (
        <li key={tag}>
          <Link
            href={`/blog/tags/${tagSlug(tag)}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-sm text-muted transition-colors hover:border-fg/20 hover:text-fg"
          >
            #{tag}
            {count !== undefined && (
              <span className="font-mono text-xs">{count}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
