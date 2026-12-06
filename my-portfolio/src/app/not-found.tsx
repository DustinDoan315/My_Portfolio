import { Container } from '@/components/Container';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="hero-glow -mt-14 pt-14">
      <Container className="pb-8 pt-24 sm:pt-32">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
          Error 404
        </p>
        <h1 className="text-display">
          Nothing <span className="text-gradient">here.</span>
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
          This page moved or never existed. The apps are still where you left
          them.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-85"
          >
            Back home
          </Link>
          <Link
            href="/apps"
            className="rounded-full border border-line bg-surface/60 px-5 py-2.5 text-sm font-medium transition-colors hover:bg-surface"
          >
            Browse apps
          </Link>
        </div>
      </Container>
    </div>
  );
}
