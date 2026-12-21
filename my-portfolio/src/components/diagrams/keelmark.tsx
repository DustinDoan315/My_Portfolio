import { ArrowDown, ArrowRight } from 'lucide-react';
import { Flow } from './Flow';

/**
 * Keelmark download sizes: the 0.3.1 Bun release archives against the
 * 0.4.0 Rust candidates from the local release rehearsal (unsigned).
 * Figures from docs/native-size-results.md and the v0.4.0 plan.
 */
const sizes = [
  { name: 'macOS arm64', bun: 38.6, rust: 1.13 },
  { name: 'macOS x64', bun: 41.6, rust: 1.2 },
  { name: 'Linux arm64', bun: 48.9, rust: 1.26 },
  { name: 'Linux x64', bun: 49.1, rust: 1.34 },
  { name: 'Windows x64', bun: 52.1, rust: 1.21 },
  { name: 'Claude Desktop bundle', bun: 81.4, rust: 2.42 },
];

function Bar({
  value,
  max,
  accent,
}: {
  value: number;
  max: number;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
        <div
          className={`h-full rounded-full ${accent ? 'bg-accent' : 'bg-muted/50'}`}
          style={{ width: `${Math.max((value / max) * 100, 1)}%` }}
        />
      </div>
      <span
        className={`w-[4.5rem] shrink-0 text-right font-mono text-[0.72rem] ${
          accent ? 'text-accent' : 'text-muted'
        }`}
      >
        {value.toFixed(value < 10 ? 2 : 1)} MiB
      </span>
    </div>
  );
}

/** Compressed download per platform, 0.3.1 (Bun) against the 0.4.0 Rust candidate. */
export function DownloadSizeDiagram() {
  const max = Math.max(...sizes.map((s) => s.bun));
  return (
    <div className="dg">
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.72rem] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-full bg-muted/50" />
          0.3.1, bun build --compile
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-full bg-accent" />
          0.4.0 candidate, Rust (unsigned)
        </span>
      </div>
      <ul className="space-y-3">
        {sizes.map((s) => (
          <li key={s.name}>
            <strong className="mb-1 block text-[0.78rem]">{s.name}</strong>
            <div className="space-y-1">
              <Bar value={s.bun} max={max} />
              <Bar value={s.rust} max={max} accent />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Median of seven runs on Apple Silicon: compiled TypeScript on Node 22 against Rust. */
export function StartupDiagram() {
  const rows = [
    {
      command: 'keelmark --version',
      time: [63.7, 6.4],
      memory: [62.9, 5.8],
    },
    {
      command: 'keelmark check --project expo-static --json',
      time: [73.3, 8.2],
      memory: [66.6, 8.1],
    },
  ];
  const metric = (label: string, unit: string, [node, rust]: number[]) => (
    <div className="dg-node">
      <strong>{label}</strong>
      <div className="mt-1.5 space-y-1">
        {[
          { who: 'Node', v: node, accent: false },
          { who: 'Rust', v: rust, accent: true },
        ].map((r) => (
          <div key={r.who} className="flex items-center gap-2">
            <span className="w-9 shrink-0 text-[0.7rem]">{r.who}</span>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
              <div
                className={`h-full rounded-full ${r.accent ? 'bg-accent' : 'bg-muted/50'}`}
                style={{ width: `${(r.v / node) * 100}%` }}
              />
            </div>
            <span
              className={`w-[4.25rem] shrink-0 text-right font-mono text-[0.72rem] ${
                r.accent ? 'text-accent' : ''
              }`}
            >
              {r.v} {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <div className="dg space-y-4">
      {rows.map((r) => (
        <div key={r.command}>
          <p className="mb-2 font-mono text-[0.75rem]">{r.command}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {metric('Time to exit', 'ms', r.time)}
            {metric('Peak memory', 'MiB', r.memory)}
          </div>
        </div>
      ))}
    </div>
  );
}

/** The compatibility check: the same arguments go to both executables, and every output must match. */
export function ParityDiagram() {
  return (
    <div className="dg">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.1fr)_auto_minmax(0,1fr)] sm:items-center">
        <div className="dg-node">
          <strong>Same arguments, same fixtures</strong>
          <span>
            Expo with an .ipa and .aab, Swift, Kotlin, React Native, Flutter, a
            folder that isn&apos;t an app, the demo
          </span>
        </div>
        <Arrow />
        <div className="space-y-2">
          <div className="dg-node">
            <em className="mb-1 block font-mono text-[0.68rem] not-italic uppercase tracking-wider text-muted">
              reference
            </em>
            <strong>TypeScript CLI at 31390c7</strong>
            <span>built from the last commit before the port, run on Node</span>
          </div>
          <div className="dg-node border-accent/50 bg-accent/5">
            <em className="mb-1 block font-mono text-[0.68rem] not-italic uppercase tracking-wider text-accent">
              candidate
            </em>
            <strong>Rust executable</strong>
            <span>cargo build --release --locked</span>
          </div>
        </div>
        <Arrow />
        <div className="dg-node">
          <strong>Must be identical</strong>
          <span>exit code, stdout, stderr and the parsed JSON</span>
          <span>Any difference fails the pull request.</span>
        </div>
      </div>
    </div>
  );
}

function Arrow() {
  return (
    <div className="flex justify-center text-muted">
      <ArrowDown className="h-4 w-4 sm:hidden" aria-hidden />
      <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden />
    </div>
  );
}

/** One library, two thin shells, and a project reader that differs on purpose. */
export function ShellsDiagram() {
  return (
    <div className="dg">
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="dg-node">
          <em className="mb-1 block font-mono text-[0.68rem] not-italic uppercase tracking-wider text-accent">
            keelmark check
          </em>
          <strong>main.rs, built with clap</strong>
          <span>
            Reads the project with <code>project::read</code>, which may run the
            project&apos;s own Expo CLI to resolve config plugins.
          </span>
        </div>
        <div className="dg-node">
          <em className="mb-1 block font-mono text-[0.68rem] not-italic uppercase tracking-wider text-accent">
            keelmark mcp
          </em>
          <strong>mcp.rs, built with rmcp</strong>
          <span>
            Reads the project with <code>project::read_static</code>, which
            never runs code from the project.
          </span>
        </div>
      </div>
      <div className="flex justify-center py-1.5 text-muted">
        <ArrowDown className="h-4 w-4" aria-hidden />
      </div>
      <div className="dg-node border-accent/50 bg-accent/5">
        <strong>One library: the same check() for both</strong>
        <span>
          builds.rs reads the .ipa and .aab, engine.rs runs the rules,
          licence.rs verifies keys offline
        </span>
      </div>
    </div>
  );
}

/** What a release has to pass, and the one step that publishes. */
export function ReleaseGatesDiagram() {
  return (
    <Flow
      steps={[
        {
          title: 'Compatibility',
          detail: 'the parity check against the TypeScript reference',
        },
        {
          title: 'Build and test',
          detail: 'cargo test and build on each of the five targets',
        },
        {
          title: 'Sign and smoke test',
          detail: 'notarize Mac builds, run --version, MCP and fixtures',
        },
        {
          title: 'Size gate',
          detail: '5 MiB per archive, 10 MiB for the bundle',
        },
        {
          title: 'Publish',
          detail: 'only on a pushed v0.4.0 tag',
          accent: true,
        },
      ]}
      edges={['', '', 'pack', 'checksums']}
    />
  );
}
