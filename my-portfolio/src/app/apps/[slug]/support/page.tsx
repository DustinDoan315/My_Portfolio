import { Container } from '@/components/Container';
import { CopyButton } from '@/components/CopyButton';
import { apps, getApp } from '@/content/apps';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AppHeader } from '../AppHeader';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => apps.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const app = getApp((await params).slug);
  return app
    ? pageMetadata({
        title: `${app.name} Support`,
        description: `Get help with ${app.name}: contact the developer, report a bug or suggest a feature.`,
        path: `/apps/${app.slug}/support`,
        image: `/apps/${app.slug}/opengraph-image`,
      })
    : {};
}

export default async function SupportPage({ params }: Props) {
  const app = getApp((await params).slug);
  if (!app) notFound();

  const subject = encodeURIComponent(`${app.name} support`);
  const osLabel = app.platforms
    .map((p) => (p === 'iOS' ? 'iOS' : p === 'Android' ? 'Android' : 'macOS'))
    .join(' or ');

  return (
    <Container>
      <AppHeader app={app} current="support" compact />
      <div className="mt-10 max-w-2xl">
        <h2 className="text-2xl font-semibold tracking-tight">Get help</h2>
        <p className="mt-3 text-[17px] leading-relaxed text-fg/80">
          Found a bug, have a question, or want to suggest a feature? Email me
          directly. I build {app.name} myself and read every message, usually
          replying within two business days.
        </p>
        <div className="mt-6 rounded-3xl border border-line bg-surface p-6">
          <p className="text-sm text-muted">Support email</p>
          <p className="mt-1 break-all text-lg font-semibold tracking-tight">
            {site.supportEmail}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <CopyButton
              value={site.supportEmail}
              label="Copy email"
              copiedLabel="Copied to clipboard"
              className="rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg hover:opacity-85"
            />
            <a
              href={`mailto:${site.supportEmail}?subject=${subject}`}
              className="inline-flex items-center rounded-full border border-line px-5 py-2.5 text-sm font-medium transition-colors hover:bg-surface-2"
            >
              Open mail app
            </a>
          </div>
        </div>
        {app.supportUrl && (
          <a
            href={app.supportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
          >
            Visit the official {app.name} support page ↗
          </a>
        )}
        <p className="mt-3 text-sm text-muted">
          Please include your device model, {osLabel} version and app version
          {app.version ? ` (latest is ${app.version})` : ''}.
        </p>

        {app.faq.length > 0 && (
          <div className="mt-14">
            <h2 className="text-2xl font-semibold tracking-tight">FAQ</h2>
            <dl className="mt-4 divide-y divide-line">
              {app.faq.map((f) => (
                <div key={f.q} className="py-5">
                  <dt className="font-medium">{f.q}</dt>
                  <dd className="mt-2 text-fg/80">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </Container>
  );
}
