import { site } from '@/content/site';
import Link from 'next/link';
import { Container } from './Container';
import { CopyButton } from './CopyButton';

export function ContactCta() {
  return (
    <section className="pt-24">
      <Container>
        <div className="hero-glow relative overflow-hidden rounded-[32px] border border-line bg-surface px-6 py-12 text-center sm:px-12 sm:py-16">
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Have an app in mind?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-muted">
            I take on a few freelance projects alongside my own apps: iOS and
            React Native, from first build to App Store release. Tell me what
            you are building.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition-opacity hover:opacity-85"
            >
              Get in touch
            </Link>
            <CopyButton
              value={site.email}
              label={site.email}
              copiedLabel="Email copied"
              className="rounded-full border border-line bg-bg/40 px-6 py-3 text-sm font-medium hover:bg-surface-2"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
