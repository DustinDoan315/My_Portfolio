import { AppStoreButton, GooglePlayButton } from '@/components/AppStoreButton';
import { Container } from '@/components/Container';
import { PostGrid } from '@/components/blog/PostCard';
import { appStoreUrl, apps, getApp } from '@/content/apps';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';
import { postsForApp } from '@/lib/posts';
import { Github } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppHeader } from './AppHeader';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => apps.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const app = getApp((await params).slug);
  if (!app) return {};
  return {
    ...pageMetadata({
      title: `${app.name}: ${app.subtitle}`,
      description: app.pitch,
      path: `/apps/${app.slug}`,
      image: `/apps/${app.slug}/opengraph-image`,
    }),
    ...(app.appStoreId && {
      itunes: { appId: app.appStoreId },
    }),
  };
}

export default async function AppPage({ params }: Props) {
  const app = getApp((await params).slug);
  if (!app) notFound();

  const storeUrl = appStoreUrl(app);
  const notes = postsForApp(app.slug);
  const shot =
    app.screenshotOrientation === 'landscape'
      ? {
          width: 1280,
          height: 800,
          sizes: '(min-width: 640px) 560px, 85vw',
          className: 'w-[85vw] rounded-xl sm:w-[560px]',
        }
      : {
          width: 660,
          height: 1435,
          sizes: '240px',
          className: 'w-[220px] rounded-[28px] sm:w-[240px]',
        };
  const jsonLd = app.status === 'live' && {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: app.name,
    description: app.pitch,
    operatingSystem: app.platforms.join(', '),
    applicationCategory: app.platforms.includes('macOS')
      ? 'DesktopApplication'
      : 'MobileApplication',
    softwareVersion: app.version,
    author: { '@type': 'Person', name: site.name, url: site.url },
    ...(storeUrl && { installUrl: storeUrl }),
  };

  return (
    <Container>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <AppHeader app={app} current="overview" />

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_16rem]">
        <div>
          <p className="text-2xl font-medium leading-snug tracking-tight">
            {app.pitch}
          </p>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-fg/80">
            {app.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <AppStoreButton app={app} />
            <GooglePlayButton app={app} />
            {app.sourceUrl && (
              <a
                href={app.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium transition-colors hover:bg-surface"
              >
                <Github className="h-4 w-4" aria-hidden />
                Source code
              </a>
            )}
          </div>
        </div>

        <aside className="space-y-6 text-sm">
          {app.stack.length > 0 && (
            <div>
              <h2 className="mb-2 font-medium text-muted">Built with</h2>
              <ul className="flex flex-wrap gap-1.5">
                {app.stack.map((s) => (
                  <li
                    key={s}
                    className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-xs"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h2 className="mb-2 font-medium text-muted">Platforms</h2>
            <p>{app.platforms.join(', ')}</p>
          </div>
          <div>
            <h2 className="mb-2 font-medium text-muted">Legal & help</h2>
            <ul className="space-y-1.5">
              <li>
                <Link
                  href={`/apps/${app.slug}/support`}
                  className="text-accent hover:underline"
                >
                  Support
                </Link>
              </li>
              <li>
                {app.privacyUrl ? (
                  <a
                    href={app.privacyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline"
                  >
                    Privacy policy ↗
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <Link
                    href={`/apps/${app.slug}/privacy`}
                    className="text-accent hover:underline"
                  >
                    Privacy policy
                  </Link>
                )}
              </li>
            </ul>
          </div>
          {app.version && (
            <div>
              <h2 className="mb-2 font-medium text-muted">Version</h2>
              <p className="font-mono">{app.version}</p>
            </div>
          )}
        </aside>
      </div>

      {/* Screenshots: horizontal rail like the App Store */}
      <section className="mt-16">
        <h2 className="mb-4 text-xl font-semibold tracking-tight">
          Screenshots
        </h2>
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
          {app.screenshots.length > 0
            ? app.screenshots.map((src, i) => (
                <Image
                  key={src}
                  src={src}
                  alt={`${app.name} screenshot ${i + 1}`}
                  width={shot.width}
                  height={shot.height}
                  sizes={shot.sizes}
                  className={`h-auto shrink-0 snap-start border border-line ${shot.className}`}
                />
              ))
            : Array.from({ length: 4 }, (_, i) => (
                <div
                  key={i}
                  className="flex aspect-[1206/2622] w-[220px] shrink-0 snap-start items-center justify-center rounded-[28px] border border-dashed border-line bg-surface text-sm text-muted sm:w-[240px]"
                  aria-hidden
                >
                  {i === 0 && 'Screenshots soon'}
                </div>
              ))}
        </div>
      </section>

      {notes.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-xl font-semibold tracking-tight">
            Notes on building {app.name}
          </h2>
          <PostGrid posts={notes} />
        </section>
      )}
    </Container>
  );
}
