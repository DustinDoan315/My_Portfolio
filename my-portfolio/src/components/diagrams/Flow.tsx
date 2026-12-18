import { ArrowDown, ArrowRight } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';

export type FlowStep = {
  title: ReactNode;
  detail?: ReactNode;
  /** A small tag above the step, such as the language it runs in. */
  tag?: string;
  /** Draws the step in the accent colour. */
  accent?: boolean;
};

function Node({ step }: { step: FlowStep }) {
  return (
    <div
      className={`dg-node h-full ${step.accent ? 'border-accent/50 bg-accent/5' : ''}`}
    >
      {step.tag && (
        <em className="mb-1 block font-mono text-[0.68rem] not-italic uppercase tracking-wider text-accent">
          {step.tag}
        </em>
      )}
      <strong>{step.title}</strong>
      {step.detail && <span>{step.detail}</span>}
    </div>
  );
}

/**
 * Steps in a row with a labelled arrow between each pair. Below 600px of
 * width it becomes a vertical list, so it reads on a phone without zooming.
 */
export function Flow({
  steps,
  edges = [],
}: {
  steps: FlowStep[];
  edges?: ReactNode[];
}) {
  return (
    <div className="dg">
      <div className="dg-wide">
        <div
          className="grid items-stretch"
          style={{
            gridTemplateColumns: steps
              .map((_, i) => (i === 0 ? 'minmax(0,1fr)' : 'auto minmax(0,1fr)'))
              .join(' '),
          }}
        >
          {steps.map((step, i) => (
            <Fragment key={i}>
              {i > 0 && (
                <div className="flex min-w-[2.75rem] max-w-[6.5rem] flex-col items-center justify-center gap-1 px-1.5 text-center">
                  {edges[i - 1] && (
                    <span className="text-[0.7rem] leading-tight text-muted">
                      {edges[i - 1]}
                    </span>
                  )}
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-muted"
                    aria-hidden
                  />
                </div>
              )}
              <Node step={step} />
            </Fragment>
          ))}
        </div>
      </div>
      <ol className="dg-narrow">
        {steps.map((step, i) => (
          <li key={i}>
            {i > 0 && (
              <div className="flex items-center gap-2 py-1.5 pl-4 text-[0.75rem] text-muted">
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden />
                {edges[i - 1]}
              </div>
            )}
            <Node step={step} />
          </li>
        ))}
      </ol>
    </div>
  );
}
