import type { App } from '@/content/apps';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

export function AppSubnav({
  app,
  current,
}: {
  app: App;
  current: 'overview' | 'privacy' | 'support';
}) {
  const items = [
    { key: 'overview', href: `/apps/${app.slug}`, label: 'Overview' },
    { key: 'support', href: `/apps/${app.slug}/support`, label: 'Support' },
    { key: 'privacy', href: `/apps/${app.slug}/privacy`, label: 'Privacy' },
  ] as const;
  const pill = 'rounded-full px-3 py-1 transition-colors';
  const idle = 'text-muted hover:bg-surface hover:text-fg';
  return (
    <nav className="flex gap-1 text-sm" aria-label={`${app.name} pages`}>
      {items.map((i) =>
        i.key === 'privacy' && app.privacyUrl ? (
          <a
            key={i.key}
            href={app.privacyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1 ${pill} ${idle}`}
          >
            {i.label}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : (
          <Link
            key={i.key}
            href={i.href}
            aria-current={current === i.key ? 'page' : undefined}
            className={`${pill} ${current === i.key ? 'bg-fg text-bg' : idle}`}
          >
            {i.label}
          </Link>
        )
      )}
    </nav>
  );
}
