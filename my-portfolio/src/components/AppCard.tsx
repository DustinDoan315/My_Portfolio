import { appStoreUrl, googlePlayUrl, type App } from '@/content/apps';
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { AppIcon } from './AppIcon';
import { StatusPill } from './StatusPill';

/**
 * Rich app card: icon, pitch and a peek at the first screenshots on a flat
 * panel in the app's own colour, so each card has its own identity.
 */
export function AppCard({
  app,
  priority,
  featured = false,
}: {
  app: App;
  priority?: boolean;
  /** Spans the full grid row and shows more screenshots. */
  featured?: boolean;
}) {
  const [brand] = app.tint;
  const landscape = app.screenshotOrientation === 'landscape';
  const peek = app.screenshots.slice(0, landscape ? 1 : featured ? 5 : 3);
  const store = appStoreUrl(app);
  const play = googlePlayUrl(app);

  return (
    <article
      className={`group relative ${featured ? 'md:col-span-2' : ''} flex flex-col overflow-hidden rounded-[28px] border border-line bg-surface transition-colors duration-200 hover:border-fg/25`}
    >
      <div className="relative flex items-start gap-4 p-6 pb-0">
        <AppIcon app={app} size={64} priority={priority} />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold tracking-tight">
            <Link
              href={`/apps/${app.slug}`}
              className="after:absolute after:inset-0 after:z-[1] after:content-['']"
            >
              {app.name}
            </Link>
          </h3>
          <p className="text-sm text-muted">{app.subtitle}</p>
          <div className="mt-2">
            <StatusPill status={app.status} version={app.version} />
          </div>
        </div>
        {store && (
          <a
            href={store}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${app.name} on the App Store`}
            className="relative z-10 inline-flex shrink-0 items-center gap-1 rounded-full bg-fg/[0.07] p-2 sm:px-3 sm:py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-fg/[0.12]"
          >
            <span className="hidden sm:inline">
              {app.platforms.includes('macOS') ? 'Mac App Store' : 'App Store'}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        )}
      </div>

      <p className="relative px-6 pt-4 text-[15px] leading-snug text-fg/85">
        {app.pitch}
      </p>
      {app.demo && (
        <a
          href={app.demo.href}
          className="relative z-10 mx-6 mt-3 inline-flex w-fit items-center gap-1 text-sm font-medium text-accent hover:underline"
        >
          {app.demo.label} <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
      )}
      {play && (
        <a
          href={play}
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 mx-6 mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-fg/[0.07] px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-fg/[0.12]"
        >
          Also on Google Play
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </a>
      )}

      {peek.length > 0 ? (
        // A flat panel in the app's colour; the screenshots run off its bottom edge.
        <div
          className={`relative mx-3 mb-3 mt-6 flex h-56 items-start gap-3 overflow-hidden rounded-[20px] px-4 pt-5 sm:h-64 ${
            featured ? 'md:h-72 ' : ''
          }${landscape ? 'justify-center' : ''}`}
          style={{
            background: app.tintIsLight
              ? 'rgb(var(--surface-2))'
              : `${brand}1f`,
          }}
        >
          {peek.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              width={landscape ? 1280 : 660}
              height={landscape ? 800 : 1435}
              sizes={landscape ? '480px' : '160px'}
              className={`h-auto shrink-0 border border-black/10 transition-transform duration-500 ${
                landscape
                  ? 'w-full max-w-2xl rounded-xl group-hover:-translate-y-2'
                  : `${featured ? 'w-[31%] md:w-[18.5%]' : 'w-[31%]'} rounded-[18px] ${
                      featured && i > 2 ? 'hidden md:block ' : ''
                    }${
                      i % 2 === 1
                        ? 'translate-y-4 group-hover:translate-y-1'
                        : 'group-hover:-translate-y-2'
                    }`
              }`}
            />
          ))}
        </div>
      ) : (
        <div className="h-6" />
      )}
    </article>
  );
}
