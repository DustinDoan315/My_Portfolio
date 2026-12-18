import { ArrowDown } from 'lucide-react';
import { Flow } from './Flow';

/** From the goal you type to the move on screen. */
export function MovePipelineDiagram() {
  return (
    <Flow
      steps={[
        {
          tag: 'You',
          title: 'Type a goal',
          detail: 'the first letter prewarms a session',
        },
        {
          tag: 'SidestepCore',
          title: 'Build the prompt',
          detail: 'about 45% of contextSize, minus the instructions',
        },
        {
          tag: 'On-device model',
          title: 'Stream a GeneratedMove',
          detail: 'a fresh session on SystemLanguageModel.default',
          accent: true,
        },
        {
          tag: 'SidestepCore',
          title: 'Policy.validate',
          detail: 'clean, check, accept or give a reason',
        },
        {
          tag: 'You',
          title: 'One move on screen',
          detail: 'or one retry: two attempts at most',
        },
      ]}
      edges={['goal', 'prompt', 'collect()', 'ok']}
    />
  );
}

/** How a request is split, and what is cut first when it doesn't fit. */
export function ContextBudgetDiagram() {
  const cuts = [
    { what: 'Completed moves', keep: 'all can go' },
    { what: 'Moves you refused', keep: 'down to 2' },
    { what: 'What the model has seen', keep: 'down to 2' },
    { what: 'Your constraints', keep: 'down to 1' },
  ];
  return (
    <div className="dg space-y-5">
      <div>
        <div className="flex h-12 overflow-hidden rounded-xl border border-line text-[0.75rem] font-medium">
          <div
            className="flex items-center justify-center border-r border-line px-2 text-center leading-tight"
            style={{ width: '14%', background: 'rgb(var(--surface-2))' }}
          >
            instructions
          </div>
          <div
            className="flex items-center justify-center border-r border-line px-2 text-center"
            style={{ width: '31%', background: 'rgb(var(--accent) / 0.14)' }}
          >
            prompt
          </div>
          <div className="flex flex-1 items-center justify-center bg-bg px-2 text-muted">
            left for the answer
          </div>
        </div>
        <div className="relative mt-1.5 h-5 text-[0.72rem] text-muted">
          <span className="absolute left-0">0</span>
          <span
            className="absolute -translate-x-1/2 font-mono"
            style={{ left: '45%' }}
          >
            45%
          </span>
          <span className="absolute right-0 font-mono">contextSize</span>
        </div>
      </div>
      <div>
        <p className="mb-2 text-[0.78rem] font-medium">
          If the prompt is too long, cut in this order:
        </p>
        <ol className="grid gap-2 sm:grid-cols-4">
          {cuts.map((c, i) => (
            <li key={c.what} className="dg-node">
              <strong>
                <span className="mr-1.5 font-mono text-accent">{i + 1}</span>
                {c.what}
              </strong>
              <span>{c.keep}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** The checks Policy.validate runs, in order, and what each outcome leads to. */
export function PolicyDiagram() {
  const checks = [
    ['unsafe', 'hazard flag or word list'],
    ['clarify', 'the model asked a question'],
    ['empty', 'under 6 characters'],
    ['notAction', '“I…”, “Maybe…”, or ends in “?”'],
    ['tooLong', 'over 160 characters'],
    ['repeatMove', 'a move you already refused'],
    ['overTime', 'longer than the time left'],
    ['notSmaller', 'over the “Smaller” limit'],
  ];
  return (
    <div className="dg space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-[0.8rem]">
        <span className="dg-node !py-1.5">
          <strong>The model’s move</strong>
        </span>
        <span className="text-muted">→</span>
        <span className="dg-node !py-1.5">
          <strong>clean()</strong>
        </span>
        <span className="text-muted">→ checks, first match wins:</span>
      </div>
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {checks.map(([reason, when]) => (
          <li key={reason} className="dg-node !py-2">
            <strong className="font-mono text-[0.78rem]">.{reason}</strong>
            <span>{when}</span>
          </li>
        ))}
      </ol>
      <div className="flex justify-center text-muted">
        <ArrowDown className="h-4 w-4" aria-hidden />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <div className="dg-node border-accent/40">
          <strong>Never retried silently</strong>
          <span>
            unsafe gets an honest screen, clarify asks you the question
          </span>
        </div>
        <div className="dg-node">
          <strong>One more try</strong>
          <span>
            format problems, at temperature 0.4 then 0.7, refused move added to
            DO NOT SUGGEST
          </span>
        </div>
        <div className="dg-node">
          <strong>Clamped, not thrown away</strong>
          <span>overTime on the last attempt</span>
        </div>
      </div>
    </div>
  );
}

/** Where the code lives, and why the extensions never call the model. */
export function SidestepModulesDiagram() {
  return (
    <div className="dg grid gap-3 sm:grid-cols-3">
      <div className="dg-node">
        <em className="mb-1 block font-mono text-[0.68rem] not-italic uppercase tracking-wider text-accent">
          Swift package
        </em>
        <strong>SidestepCore</strong>
        <span>
          models, state machine, prompts, context budget, policy, storage. Only
          imports Foundation, so its tests run on Linux in CI.
        </span>
      </div>
      <div className="dg-node border-accent/40 bg-accent/5">
        <em className="mb-1 block font-mono text-[0.68rem] not-italic uppercase tracking-wider text-accent">
          App target
        </em>
        <strong>SwiftUI + FoundationModelsEngine</strong>
        <span>
          the one file that talks to the model, behind the MoveProposing
          protocol.
        </span>
      </div>
      <div className="dg-node">
        <em className="mb-1 block font-mono text-[0.68rem] not-italic uppercase tracking-wider text-accent">
          Extensions
        </em>
        <strong>Widgets, controls, Live Activity</strong>
        <span>
          read one snapshot from the App Group. They never run the model.
        </span>
      </div>
    </div>
  );
}
