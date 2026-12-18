import { AppCard } from '@/components/AppCard';
import { Container } from '@/components/Container';
import { Section } from '@/components/Section';
import { appsByStatus, STATUS_LABEL, type AppStatus } from '@/content/apps';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Apps',
  description:
    'iOS, Android and macOS apps designed, built and shipped by Dustin Doan.',
  path: '/apps',
});

const groups: AppStatus[] = ['live', 'in-review', 'in-development'];

export default function AppsPage() {
  return (
    <>
      <div className="hero-glow -mt-14 pt-14">
        <Container className="pt-16 sm:pt-20">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
            Portfolio
          </p>
          <h1 className="text-display">Apps</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Everything I&apos;ve shipped or am about to ship. Each one is
            designed, built and maintained by me.
          </p>
        </Container>
      </div>
      {groups.map((status) => {
        const list = appsByStatus(status);
        if (!list.length) return null;
        return (
          <Section
            key={status}
            title={STATUS_LABEL[status]}
            aside={`${list.length}`}
          >
            <div className="grid gap-6 md:grid-cols-2">
              {list.map((app, i) => (
                <AppCard
                  key={app.slug}
                  app={app}
                  priority={i < 2}
                  featured={i === 0 && list.length % 2 === 1}
                />
              ))}
            </div>
          </Section>
        );
      })}
    </>
  );
}
