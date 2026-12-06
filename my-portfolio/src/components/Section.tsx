import type { ReactNode } from 'react';
import { Container } from './Container';

export function Section({
  id,
  eyebrow,
  title,
  aside,
  children,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 pt-20 sm:pt-24">
      <Container>
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            {eyebrow && (
              <p className="mb-2 font-mono text-xs uppercase tracking-[0.14em] text-accent">
                {eyebrow}
              </p>
            )}
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {title}
            </h2>
          </div>
          {aside && (
            <div className="hidden pb-1 text-sm text-muted sm:block">
              {aside}
            </div>
          )}
        </div>
        {children}
      </Container>
    </section>
  );
}
