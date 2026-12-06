import { AppCard } from '@/components/AppCard';
import { AppIcon } from '@/components/AppIcon';
import { ContactCta } from '@/components/ContactCta';
import { Container } from '@/components/Container';
import { FeaturedProjectCard } from '@/components/FeaturedProjectCard';
import { HeroShowcase } from '@/components/HeroShowcase';
import { OssList } from '@/components/OssList';
import { Section } from '@/components/Section';
import { StatusPill } from '@/components/StatusPill';
import { intro, keywords } from '@/content/about';
import { apps, appsByStatus } from '@/content/apps';
import { featuredProjects, ossProjects, totalStars } from '@/content/oss';
import { site } from '@/content/site';
import { ArrowRight, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function HomePage() {
  const live = appsByStatus('live');
  const upcoming = apps.filter((a) => a.status !== 'live');
  const showcase = ['glimpsed', 'sidestep', 'fitthru']
    .map((slug) => live.find((a) => a.slug === slug))
    .filter((a) => a !== undefined);

  const stats = [
    { value: live.length, label: 'apps live in the stores' },
    { value: upcoming.length, label: 'more in the works' },
    { value: totalStars, label: 'GitHub stars' },
  ];

  return (
    <>
      {/* Hero */}
      <div className="hero-glow -mt-14 pt-14">
        <Container className="grid items-center gap-12 pb-4 pt-14 sm:pt-20 lg:grid-cols-[1.15fr_1fr] lg:gap-8">
          <div>
            <div className="mb-8 flex items-center gap-3">
              <Image
                src={site.avatar}
                alt={site.name}
                width={44}
                height={44}
                priority
                className="rounded-full ring-2 ring-surface"
              />
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 text-xs text-muted backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-live opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-live" />
                </span>
                Available for new projects
              </span>
            </div>
            <h1 className="text-display max-w-2xl">
              I build mobile apps, made{' '}
              <span className="text-gradient">smarter with AI.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              {site.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/apps"
                className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-85"
              >
                Browse my apps
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a
                href="/contact"
                className="rounded-full border border-line bg-surface/60 px-5 py-2.5 text-sm font-medium backdrop-blur transition-colors hover:bg-surface"
              >
                Work with me
              </a>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-3xl font-bold tracking-tight">
                    {s.value}
                  </dd>
                  <dd className="mt-1 text-xs leading-snug text-muted sm:text-sm">
                    {s.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <HeroShowcase apps={showcase} />
        </Container>
      </div>

      {/* Live apps */}
      <Section
        eyebrow="Shipped"
        title="Live in the stores"
        aside={
          <Link href="/apps" className="hover:text-fg">
            All apps →
          </Link>
        }
      >
        <div className="grid gap-6 md:grid-cols-2">
          {live.map((app, i) => (
            <AppCard
              key={app.slug}
              app={app}
              priority={i < 2}
              featured={i === 0 && live.length % 2 === 1}
            />
          ))}
        </div>
      </Section>

      {/* Upcoming */}
      <Section
        eyebrow="Coming next"
        title="On the workbench"
        aside="In review and in development"
      >
        <ul className="grid gap-3 sm:grid-cols-2">
          {upcoming.map((app) => (
            <li key={app.slug}>
              <Link
                href={`/apps/${app.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-fg/20"
              >
                <AppIcon app={app} size={52} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium tracking-tight">
                    {app.name}
                    {app.platforms.includes('macOS') && (
                      <span className="ml-2 rounded bg-surface-2 px-1.5 py-0.5 text-[11px] text-muted">
                        macOS
                      </span>
                    )}
                  </p>
                  <p className="truncate text-sm text-muted">{app.pitch}</p>
                  <div className="mt-2">
                    <StatusPill status={app.status} />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Open source */}
      <Section
        id="open-source"
        eyebrow="Community"
        title="Open source"
        aside={
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5" aria-hidden /> {totalStars} total
          </span>
        }
      >
        <div className="mb-6 grid gap-6 lg:grid-cols-2">
          {featuredProjects.map((p) => (
            <FeaturedProjectCard key={p.name} project={p} compact />
          ))}
        </div>
        <OssList projects={ossProjects} />
        <Link
          href="/open-source"
          className="mt-6 inline-block text-accent hover:underline"
        >
          All open source →
        </Link>
      </Section>

      {/* About teaser */}
      <Section eyebrow="Background" title="About">
        <div className="max-w-2xl">
          <p className="text-xl leading-relaxed text-muted">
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
          <ul className="mt-5 flex flex-wrap gap-2">
            {keywords.map((k) => (
              <li
                key={k}
                className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-sm font-medium text-accent"
              >
                {k}
              </li>
            ))}
          </ul>
          <Link
            href="/about"
            className="mt-6 inline-block text-accent hover:underline"
          >
            More about me →
          </Link>
        </div>
      </Section>

      <ContactCta />
    </>
  );
}
