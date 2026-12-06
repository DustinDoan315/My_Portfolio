import { languageColor, type FeaturedProject } from '@/content/oss';
import { ArrowUpRight, Github, Star } from 'lucide-react';
import Image from 'next/image';
import { CopyButton } from './CopyButton';

export function FeaturedProjectCard({
  project: p,
  compact = false,
}: {
  project: FeaturedProject;
  compact?: boolean;
}) {
  return (
    <article className="hero-glow group relative flex flex-col overflow-hidden rounded-[28px] border border-line bg-surface p-6 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgb(0_0_0/0.35)] sm:p-8">
      <div className="flex items-start gap-4">
        {p.icon.masked ? (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] border border-line bg-bg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.icon.light}
              alt=""
              className={`h-8 w-8 ${p.icon.dark ? 'dark:hidden' : ''}`}
            />
            {p.icon.dark && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.icon.dark}
                alt=""
                className="hidden h-8 w-8 dark:block"
              />
            )}
          </div>
        ) : (
          <Image
            src={p.icon.light}
            alt=""
            width={56}
            height={56}
            className="h-14 w-14 shrink-0 object-contain"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-semibold tracking-tight">{p.name}</h3>
            <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent">
              {p.badge}
            </span>
          </div>
          <p className="mt-1 text-[15px] text-fg/85">{p.tagline}</p>
        </div>
      </div>

      {!compact && (
        <p className="mt-5 text-[15px] leading-relaxed text-muted">
          {p.description}
        </p>
      )}

      <ul className="mt-5 flex flex-wrap gap-2">
        {p.highlights.map((h) => (
          <li
            key={h}
            className="rounded-full bg-surface-2 px-3 py-1 text-xs text-muted"
          >
            {h}
          </li>
        ))}
      </ul>

      {p.install && !compact && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-bg px-4 py-3 font-mono text-[13px]">
          <span className="select-none text-accent">$</span>
          <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">
            {p.install}
          </code>
          <CopyButton
            value={p.install}
            label="Copy install command"
            iconOnly
            className="shrink-0 rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg"
          />
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-6 text-sm">
        <span className="inline-flex items-center gap-1.5 text-muted">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{
              background: languageColor[p.language] ?? 'rgb(var(--muted))',
            }}
          />
          {p.language}
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
          <Star className="h-3.5 w-3.5" aria-hidden />
          <span className="sr-only">Stars:</span>
          {p.stars}
        </span>
        <span className="flex-1" />
        <a
          href={p.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium hover:text-accent"
        >
          <Github className="h-4 w-4" aria-hidden />
          GitHub
        </a>
        {p.homepage && (
          <a
            href={p.homepage}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-fg px-4 py-2 font-medium text-bg transition-opacity hover:opacity-85"
          >
            {p.homepage.includes('releases') ? 'Download' : 'Website'}
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        )}
      </div>
    </article>
  );
}
