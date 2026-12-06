import { ContactPanel } from '@/components/ContactPanel';
import { Container } from '@/components/Container';
import { Section } from '@/components/Section';
import { site } from '@/content/site';
import { Bot, Smartphone, Wrench } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact',
  description: `Get in touch with ${site.name}, ${site.role}.`,
};

const offers = [
  {
    icon: Smartphone,
    title: 'Mobile apps',
    body: 'iOS, Android and Mac apps from idea to store listing, in SwiftUI or React Native.',
  },
  {
    icon: Bot,
    title: 'AI features',
    body: 'On-device models, text recognition and generative features that feel native.',
  },
  {
    icon: Wrench,
    title: 'Rescue & polish',
    body: 'App Review rejections, performance, release pipelines and the last 10% of polish.',
  },
];

export default function ContactPage() {
  return (
    <>
      <div className="hero-glow -mt-14 pt-14">
        <Container className="pt-16 sm:pt-20">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
            Contact
          </p>
          <h1 className="text-display max-w-3xl">
            Let&apos;s build something{' '}
            <span className="text-gradient">people use.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Open to freelance projects and full-time mobile roles. Send a few
            lines about what you are building and I will get back to you.
          </p>
        </Container>
      </div>

      <Section eyebrow="Reach me" title="Say hello">
        <ContactPanel />
      </Section>

      <Section eyebrow="Ways I can help" title="What I work on">
        <div className="grid gap-4 md:grid-cols-3">
          {offers.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-3xl border border-line bg-surface p-6"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                <Icon className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="mt-5 font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                {body}
              </p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
