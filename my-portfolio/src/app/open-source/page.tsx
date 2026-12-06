import { Container } from '@/components/Container';
import { FeaturedProjectCard } from '@/components/FeaturedProjectCard';
import { Section } from '@/components/Section';
import {
  featuredProjects,
  languageColor,
  ossProjects,
  repoCount,
  totalStars,
  type OssProject,
} from '@/content/oss';
import { site } from '@/content/site';
import { ArrowUpRight, Github, Package, Star } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Open Source',
  description:
    'Mac apps, developer tools, React Native libraries and starter kits by Dustin Doan.',
};

const github = site.socials.find((s) => s.label === 'GitHub')!.href;

function ProjectCard({ p }: { p: OssProject }) {
  return (
    <article className="group relative flex flex-col rounded-3xl border border-line bg-surface p-6 transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-fg/25">
      <div className="flex items-start justify-between gap-4">
        <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted">
          {p.kind === 'library' ? 'Library' : 'Starter'}
        </span>
        <ArrowUpRight
          className="h-4 w-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg"
          aria-hidden
        />
      </div>
      <h3 className="mt-4 break-all font-mono text-[15px] font-semibold group-hover:text-accent">
        <a
          href={p.href}
          target="_blank"
          rel="noopener noreferrer"
          className="after:absolute after:inset-0 after:rounded-3xl after:content-['']"
        >
          {p.name}
        </a>
      </h3>
      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">
        {p.description}
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: languageColor[p.language] }}
          />
          {p.language}
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-xs">
          <Star className="h-3.5 w-3.5" aria-hidden />
          <span className="sr-only">Stars:</span>
          {p.stars}
        </span>
        {p.npm && (
          <a
            href={p.npm}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 font-mono text-xs text-fg hover:text-accent"
          >
            <Package className="h-3.5 w-3.5" aria-hidden /> npm
            <ArrowUpRight className="h-3 w-3" aria-hidden />
          </a>
        )}
      </div>
    </article>
  );
}

export default function OpenSourcePage() {
  const stats = [
    { value: totalStars, label: 'GitHub stars' },
    { value: repoCount, label: 'public projects' },
    { value: 1, label: 'npm package' },
  ];

  return (
    <>
      <div className="hero-glow -mt-14 pt-14">
        <Container className="pt-16 sm:pt-20">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
            Open source
          </p>
          <h1 className="text-display max-w-3xl">
            Built in the open,{' '}
            <span className="text-gradient">shared for free.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Tools and libraries that came out of shipping my own apps. If one
            saves you an afternoon, that is the whole point.
          </p>
          <dl className="mt-10 flex flex-wrap gap-3">
            {stats.map((s) => (
              <div
                key={s.label}
                className="flex items-baseline gap-2 rounded-2xl border border-line bg-surface/70 px-4 py-2.5 backdrop-blur"
              >
                <dd className="text-xl font-bold tracking-tight">{s.value}</dd>
                <dt className="text-sm text-muted">{s.label}</dt>
              </div>
            ))}
          </dl>
        </Container>
      </div>

      <Section eyebrow="New" title="Featured projects">
        <div className="grid gap-6 lg:grid-cols-2">
          {featuredProjects.map((p) => (
            <FeaturedProjectCard key={p.name} project={p} />
          ))}
        </div>
      </Section>

      <Section
        eyebrow="React Native"
        title="Libraries & starters"
        aside={`${ossProjects.length} repositories`}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {ossProjects.map((p) => (
            <ProjectCard key={p.name} p={p} />
          ))}
        </div>
      </Section>

      <Container className="pt-16">
        <a
          href={github}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col items-start justify-between gap-4 rounded-3xl border border-line bg-surface p-6 transition-colors hover:border-fg/25 sm:flex-row sm:items-center sm:p-8"
        >
          <span className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-fg text-bg">
              <Github className="h-6 w-6" aria-hidden />
            </span>
            <span>
              <span className="block font-semibold tracking-tight">
                Everything else is on GitHub
              </span>
              <span className="block text-sm text-muted">
                github.com/{site.handle}
              </span>
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-accent">
            Visit profile
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </a>
      </Container>
    </>
  );
}
