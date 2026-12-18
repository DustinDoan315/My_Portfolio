import { AndroidIcon, AppleIcon } from '@/components/BrandIcons';
import { ContactPanel } from '@/components/ContactPanel';
import { Container } from '@/components/Container';
import { Section } from '@/components/Section';
import {
  highlights,
  intro,
  keywords,
  principles,
  timeline,
  toolbox,
} from '@/content/about';
import { apps, appsByStatus } from '@/content/apps';
import { site, youtube } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';
import { posts } from '@/lib/posts';
import {
  Bot,
  CalendarDays,
  Hammer,
  Layers,
  MapPin,
  PenLine,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  UserRound,
  Wrench,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export const metadata = pageMetadata({
  title: 'About',
  description: `About ${site.name}, an indie ${site.role} in ${site.location}: apps, open source and the story behind them.`,
  path: '/about',
});

const principleIcons = [Rocket, Sparkles, ShieldCheck];
const highlightIcons = { apps: Smartphone, solo: UserRound, ai: Bot };
const platforms = [
  { icon: AppleIcon, label: 'iOS' },
  { icon: AndroidIcon, label: 'Android' },
  { icon: AppleIcon, label: 'macOS' },
  { icon: Bot, label: 'AI' },
];
const toolboxIcons: Record<string, typeof Smartphone> = {
  Mobile: Smartphone,
  'State & data': Layers,
  AI: Bot,
  Shipping: Wrench,
};

export default function AboutPage() {
  const live = appsByStatus('live');
  const facts = [
    { icon: CalendarDays, value: '5', label: 'years building mobile apps' },
    {
      icon: Store,
      value: String(live.length),
      label: 'apps live in the stores',
    },
    {
      icon: Hammer,
      value: String(apps.length - live.length),
      label: 'more on the workbench',
    },
    {
      icon: PenLine,
      value: String(posts.length),
      label: posts.length === 1 ? 'post on the blog' : 'posts on the blog',
    },
  ];

  return (
    <>
      <div className="hero-glow -mt-14 pt-14">
        <Container className="grid gap-12 pt-16 sm:pt-20 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div className="min-w-0">
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
              About
            </p>
            <h1 className="text-display">Hi, I&apos;m Dustin.</h1>
            <p className="mt-4 inline-flex items-center gap-1.5 text-muted">
              <MapPin className="h-4 w-4" aria-hidden />
              {site.role} · {site.location}
            </p>
            <p className="mt-8 max-w-2xl text-xl leading-relaxed text-muted sm:text-2xl sm:leading-relaxed">
              {intro.split('**').map((part, i) =>
                i % 2 ? (
                  <strong key={i} className="font-semibold text-fg">
                    {part}
                  </strong>
                ) : (
                  part
                )
              )}
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {keywords.map((k) => (
                <li
                  key={k}
                  className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-sm font-medium text-accent"
                >
                  {k}
                </li>
              ))}
            </ul>
            <ul className="mt-10 grid max-w-2xl gap-3">
              {highlights.map((h) => {
                const Icon = highlightIcons[h.key];
                return (
                  <li
                    key={h.key}
                    className="flex gap-4 rounded-2xl border border-line bg-surface/70 p-5 backdrop-blur"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span>
                      <span className="block font-semibold tracking-tight">
                        {h.title}
                      </span>
                      <span className="mt-1 block text-[15px] leading-relaxed text-muted">
                        {h.body}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/apps"
                className="rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-85"
              >
                See what I&apos;ve shipped
              </Link>
              <a
                href={youtube.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-line bg-surface/60 px-5 py-2.5 text-sm font-medium transition-colors hover:bg-surface"
              >
                Watch {youtube.name}
              </a>
            </div>
          </div>

          <aside className="lg:pt-10">
            <div className="rounded-[28px] border border-line bg-surface p-5 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.4)] sm:p-6 lg:sticky lg:top-24">
              <div className="flex items-center gap-4">
                <Image
                  src={site.avatar}
                  alt={site.name}
                  width={72}
                  height={72}
                  priority
                  className="h-[72px] w-[72px] shrink-0 rounded-2xl object-cover ring-1 ring-line"
                />
                <div className="min-w-0">
                  <p className="text-2xl font-bold tracking-tight">
                    {site.name}
                  </p>
                  <p className="text-sm text-muted">
                    {site.legalName} · @{site.handle}
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-live-text">
                    <span className="h-1.5 w-1.5 rounded-full bg-live" />
                    Open to freelance projects
                  </p>
                </div>
              </div>

              <ul className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">
                {platforms.map(({ icon: Icon, label }) => (
                  <li
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-sm"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </li>
                ))}
              </ul>

              <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
                {facts.map(({ icon: Icon, value, label }) => (
                  <div key={label} className="rounded-2xl bg-surface-2 p-4">
                    <Icon className="h-4 w-4 text-muted" aria-hidden />
                    {/* Label first in the DOM so screen readers say
                        "years building mobile apps, 5"; the value shows on top. */}
                    <div className="mt-3 flex flex-col-reverse">
                      <dt className="mt-0.5 text-xs leading-snug text-muted">
                        {label}
                      </dt>
                      <dd className="text-2xl font-bold tracking-tight">
                        {value}
                      </dd>
                    </div>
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
