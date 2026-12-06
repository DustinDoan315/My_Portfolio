import { ContactPanel } from '@/components/ContactPanel';
import { Container } from '@/components/Container';
import { Section } from '@/components/Section';
import { principles, story, timeline, toolbox } from '@/content/about';
import { apps, appsByStatus } from '@/content/apps';
import { totalStars } from '@/content/oss';
import { site } from '@/content/site';
import {
  Bot,
  Layers,
  MapPin,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About',
  description: `About ${site.name}, ${site.role} in ${site.location}.`,
};

const principleIcons = [Rocket, Sparkles, ShieldCheck];
const toolboxIcons: Record<string, typeof Smartphone> = {
  Mobile: Smartphone,
  'State & data': Layers,
  AI: Bot,
  Shipping: Wrench,
};

export default function AboutPage() {
  const live = appsByStatus('live');
  const facts = [
    { value: '5', label: 'years building mobile apps' },
    { value: String(live.length), label: 'apps live in the stores' },
    {
      value: String(apps.length - live.length),
      label: 'more on the workbench',
    },
    { value: String(totalStars), label: 'GitHub stars' },
  ];

  return (
    <>
      <div className="hero-glow -mt-14 pt-14">
        <Container className="grid gap-12 pt-16 sm:pt-20 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div className="min-w-0">
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
              About
            </p>
            <h1 className="text-display">
              Hi, I&apos;m <span className="text-gradient">Dustin.</span>
            </h1>
            <p className="mt-4 inline-flex items-center gap-1.5 text-muted">
              <MapPin className="h-4 w-4" aria-hidden />
              {site.role} · {site.location}
            </p>
            <div className="mt-8 max-w-2xl space-y-5 text-[17px] leading-relaxed text-fg/85">
              {story.map((p, i) => (
                <p
                  key={p.slice(0, 24)}
                  className={i === 0 ? 'text-xl leading-relaxed text-fg' : ''}
                >
                  {p}
                </p>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/apps"
                className="rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-85"
              >
                See what I&apos;ve shipped
              </Link>
              <Link
                href="/contact"
                className="rounded-full border border-line bg-surface/60 px-5 py-2.5 text-sm font-medium transition-colors hover:bg-surface"
              >
                Get in touch
              </Link>
            </div>
          </div>

          <aside className="lg:pt-10">
            <div className="rounded-[32px] border border-line bg-surface p-3 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.4)] lg:sticky lg:top-24">
              <div className="hero-glow flex aspect-[4/3] w-full flex-col justify-end rounded-[24px] bg-surface-2 p-6">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                  @{site.handle}
                </p>
                <p className="mt-2 text-4xl font-bold tracking-tight">
                  {site.name}
                </p>
                <p className="mt-1 text-sm text-muted">{site.legalName}</p>
              </div>
              <dl className="grid grid-cols-2 gap-2 pt-3">
                {facts.map((f) => (
                  <div key={f.label} className="rounded-2xl bg-surface-2 p-4">
                    <dd className="text-2xl font-bold tracking-tight">
                      {f.value}
                    </dd>
                    <dt className="mt-1 text-xs leading-snug text-muted">
                      {f.label}
                    </dt>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </Container>
      </div>

      <Section eyebrow="Principles" title="How I work">
        <div className="grid gap-4 md:grid-cols-3">
          {principles.map((p, i) => {
            const Icon = principleIcons[i] ?? Sparkles;
            return (
              <div
                key={p.title}
                className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6"
              >
                <span
                  aria-hidden
                  className="absolute -right-2 -top-6 font-mono text-[96px] font-bold leading-none text-fg/[0.04]"
                >
                  0{i + 1}
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="mt-5 font-semibold tracking-tight">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">
                  {p.body}
                </p>
              </div>
            );
          })}
        </div>
      </Section>

      <Section eyebrow="Stack" title="Toolbox">
        <div className="grid gap-4 sm:grid-cols-2">
          {toolbox.map((t) => {
            const Icon = toolboxIcons[t.group] ?? Layers;
            return (
              <div
                key={t.group}
                className="rounded-3xl border border-line bg-surface p-6"
              >
                <h3 className="flex items-center gap-2 font-semibold tracking-tight">
                  <Icon className="h-4 w-4 text-accent" aria-hidden />
                  {t.group}
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {t.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-line bg-bg px-3 py-1 text-sm"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </Section>

      {timeline.length > 0 && (
        <Section eyebrow="Career" title="Experience">
          <ol className="divide-y divide-line">
            {timeline.map((t) => (
              <li
                key={t.period + t.org}
                className="flex flex-col gap-1 py-5 sm:flex-row sm:gap-8"
              >
                <span className="w-36 shrink-0 font-mono text-sm text-muted">
                  {t.period}
                </span>
                <div>
                  <p>
                    <span className="font-medium">{t.role}</span>
                    <span className="text-muted">
                      {' · '}
                      {t.url ? (
                        <a
                          href={t.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-fg"
                        >
                          {t.org}
                        </a>
                      ) : (
                        t.org
                      )}
                    </span>
                  </p>
                  {t.summary && (
                    <p className="mt-1 text-[15px] text-muted">{t.summary}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Section>
      )}

      <Section id="contact" eyebrow="Contact" title="Let's talk">
        <ContactPanel />
      </Section>
    </>
  );
}
