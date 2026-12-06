import { appStoreUrl, googlePlayUrl, type App } from '@/content/apps';
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { AppIcon } from './AppIcon';
import { StatusPill } from './StatusPill';

/**
 * Rich app card: icon, pitch and a peek at the first screenshots,
 * washed with the app's own tint so each card has its own identity.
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
  const [from, to] = app.tint;
  const landscape = app.screenshotOrientation === 'landscape';
  const peek = app.screenshots.slice(0, landscape ? 1 : featured ? 5 : 3);
  const store = appStoreUrl(app);
  const play = googlePlayUrl(app);

  return (
    <article
      className={`group relative ${featured ? 'md:col-span-2' : ''}  flex flex-col overflow-hidden rounded-[28px] border border-line bg-surface transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgb(0_0_0/0.35)]`}
    >
      {/* Tint wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.14] transition-opacity duration-300 group-hover:opacity-[0.22]"
        style={{
          background: `radial-gradient(120% 70% at 0% 100%, ${from}, transparent 70%), radial-gradient(90% 60% at 100% 100%, ${to}, transparent 70%)`,
        }}
      />

      <div className="relative flex items-start gap-4 p-6 pb-0">
        <AppIcon app={app} size={64} priority={priority} />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold tracking-tight">
            <Link
              href={`/apps/${app.slug}`}
              className="after:absolute after:inset-0 after:content-['']"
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
            <span className="hidden sm:inline">App Store</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        )}
      </div>

      <p className="relative px-6 pt-4 text-[15px] leading-snug text-fg/85">
        {app.pitch}
      </p>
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
        <div
          className={`relative mt-6 flex h-56 items-start gap-3 overflow-hidden px-6 sm:h-64 ${
            featured ? 'md:h-72 ' : ''
          }${landscape ? 'justify-center' : ''}`}
        >
          {peek.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              width={landscape ? 1280 : 660}
              height={landscape ? 800 : 1435}
              sizes={landscape ? '480px' : '160px'}
              className={`h-auto shrink-0 border border-line/80 shadow-lg transition-transform duration-500 ${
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
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface to-transparent"
          />
        </div>
      ) : (
        <div className="h-6" />
      )}
    </article>
  );
}
