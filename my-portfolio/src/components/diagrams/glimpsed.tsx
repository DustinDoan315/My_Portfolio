import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react';
import type { ReactNode } from 'react';

function Lane({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center font-mono text-[0.68rem] uppercase leading-tight tracking-wider text-accent">
      {children}
    </div>
  );
}

function Node({ title, detail }: { title: ReactNode; detail?: ReactNode }) {
  return (
    <div className="dg-node">
      <strong>{title}</strong>
      {detail && <span>{detail}</span>}
    </div>
  );
}

const Right = () => (
  <div className="flex items-center justify-center px-1">
    <ArrowRight className="h-4 w-4 text-muted" aria-hidden />
  </div>
);

/** Glimpsed's OCR path: only an asset ID crosses into Swift, only text comes back. */
export function OcrBridgeDiagram() {
  return (
    <div className="dg">
      <div className="dg-wide">
        <div className="grid grid-cols-[6.5rem_minmax(0,1fr)_2rem_minmax(0,1fr)_2rem_minmax(0,1fr)] gap-y-0">
          <Lane>Swift · background queue</Lane>
          <Node title="PhotoKit" detail="loads the image, max 2048 px" />
          <Right />
          <Node
            title="Vision text request"
            detail="reads each line and its box"
          />
          <div />
          <div />

          <div className="col-span-6 grid grid-cols-[6.5rem_minmax(0,1fr)_2rem_minmax(0,1fr)_2rem_minmax(0,1fr)] items-center py-2">
            <div className="text-[0.68rem] leading-tight text-muted">
              the bridge
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[0.75rem] text-muted">
              <ArrowUp className="h-4 w-4" aria-hidden />
              <span className="dg-chip">asset ID</span>
            </div>
            <div />
            <div className="flex items-center justify-center gap-1.5 text-[0.75rem] text-muted">
              <ArrowDown className="h-4 w-4" aria-hidden />
              <span className="dg-chip">text + line boxes</span>
            </div>
            <div className="col-span-2 border-t border-dashed border-line" />
          </div>

          <Lane>TypeScript</Lane>
          <Node title="Job queue" detail="picks the next screenshot" />
          <div />
          <Node title="Queue, fold, index" detail="saves text and boxes" />
          <Right />
          <Node title="SQLite FTS5" detail="search by the words" />
        </div>
      </div>
      <ol className="dg-narrow space-y-0">
        <li>
          <Node
            title="TypeScript: job queue"
            detail="picks the next screenshot"
          />
        </li>
        <li className="flex items-center gap-2 py-1.5 pl-4 text-[0.75rem] text-muted">
          <ArrowDown className="h-4 w-4" aria-hidden />{' '}
          <span className="dg-chip">asset ID</span> across the bridge
        </li>
        <li>
          <Node title="Swift: PhotoKit" detail="loads the image, max 2048 px" />
        </li>
        <li className="flex items-center gap-2 py-1.5 pl-4 text-muted">
          <ArrowDown className="h-4 w-4" aria-hidden />
        </li>
        <li>
          <Node
            title="Swift: Vision text request"
            detail="reads each line and its box"
          />
        </li>
        <li className="flex items-center gap-2 py-1.5 pl-4 text-[0.75rem] text-muted">
          <ArrowDown className="h-4 w-4" aria-hidden />{' '}
          <span className="dg-chip">text + line boxes</span> back across
        </li>
        <li>
          <Node
            title="TypeScript: queue, fold, index"
            detail="saves text and boxes"
          />
        </li>
        <li className="flex items-center gap-2 py-1.5 pl-4 text-muted">
          <ArrowDown className="h-4 w-4" aria-hidden />
        </li>
        <li>
          <Node title="SQLite FTS5" detail="search by the words" />
        </li>
      </ol>
    </div>
  );
}

/** One panel of the coordinate diagram: the same line box, measured from two origins. */
function CoordPanel({ origin }: { origin: 'bottom' | 'top' }) {
  // Panel: x 30..230, y 30..210 (200 × 180). Example box from y=0.26 to 0.38 (top-left origin).
  const x0 = 30;
  const y0 = 30;
  const w = 200;
  const h = 180;
  const box = { x: x0 + 0.12 * w, y: y0 + 0.26 * h, w: 0.62 * w, h: 0.12 * h };
  const bottom = origin === 'bottom';
  const ox = x0;
  const oy = bottom ? y0 + h : y0;
  const axisEnd = bottom ? y0 + 6 : y0 + h - 6;
  const tip = bottom ? -1 : 1;
  return (
    <svg
      viewBox="0 0 270 250"
      className="dg-svg h-auto w-full max-w-[300px]"
      aria-hidden
    >
      <text x="135" y="16" textAnchor="middle" fontSize="13" fontWeight="600">
        {bottom ? 'Vision' : 'UIKit and React Native'}
      </text>
      <rect x={x0} y={y0} width={w} height={h} rx="10" className="dg-panel" />
      {/* Text lines suggesting a screenshot. */}
      {[0.1, 0.5, 0.6, 0.7].map((t) => (
        <rect
          key={t}
          x={x0 + 0.12 * w}
          y={y0 + t * h + 4}
          width={w * (t === 0.1 ? 0.4 : 0.5)}
          height="6"
          rx="3"
          className="dg-box"
        />
      ))}
      <rect
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
        rx="4"
        className="dg-accent-line"
        strokeWidth="2"
        style={{ fill: 'rgb(var(--accent) / 0.12)' }}
      />
      <text
        x={box.x + 8}
        y={box.y + box.h / 2 + 4}
        fontSize="11"
        className="dg-mono"
      >
        a line of text
      </text>
      {/* y axis from the origin */}
      <line
        x1={ox}
        y1={oy}
        x2={ox}
        y2={axisEnd}
        className="dg-accent-line"
        strokeWidth="2"
      />
      <polygon
        points={`${ox - 5},${axisEnd - tip * 8} ${ox + 5},${axisEnd - tip * 8} ${ox},${axisEnd}`}
        className="dg-accent-fill"
      />
      <circle cx={ox} cy={oy} r="4.5" className="dg-accent-fill" />
      <text
        x={ox + 8}
        y={bottom ? oy - 6 : oy + 14}
        fontSize="11"
        className="dg-mono dg-muted"
      >
        (0, 0)
      </text>
      <text
        x={ox - 8}
        y={(y0 + y0 + h) / 2 + 4}
        fontSize="12"
        textAnchor="end"
        className="dg-mono"
      >
        y
      </text>
      {/* measured value */}
      {bottom ? (
        <>
          <line
            x1={box.x + box.w + 8}
            y1={box.y}
            x2={box.x + box.w + 8}
            y2={y0 + h}
            className="dg-line"
            strokeDasharray="3 3"
          />
          <text
            x={box.x + box.w + 12}
            y={y0 + h - 8}
            fontSize="11"
            className="dg-mono"
          >
            maxY = 0.74
          </text>
        </>
      ) : (
        <>
          <line
            x1={box.x + box.w + 8}
            y1={y0}
            x2={box.x + box.w + 8}
            y2={box.y}
            className="dg-line"
            strokeDasharray="3 3"
          />
          <text
            x={box.x + box.w + 12}
            y={y0 + 16}
            fontSize="11"
            className="dg-mono"
          >
            y = 0.26
          </text>
        </>
      )}
      <text
        x="135"
        y="238"
        textAnchor="middle"
        fontSize="11.5"
        className="dg-muted"
      >
        {bottom
          ? 'origin at the bottom left, y goes up'
          : 'origin at the top left, y goes down'}
      </text>
    </svg>
  );
}

/** Vision's bottom-left boxes, converted once in Swift to the top-left boxes UIKit uses. */
export function CoordinateFlipDiagram() {
  return (
    <div className="dg">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <CoordPanel origin="bottom" />
        <div className="flex flex-col items-center gap-1.5 text-center">
          <code className="dg-chip !text-[0.8rem] text-fg">
            y = 1 − box.maxY
          </code>
          <span className="text-[0.72rem] text-muted">once, in Swift</span>
          <ArrowRight
            className="hidden h-5 w-5 text-muted sm:block"
            aria-hidden
          />
        </div>
        <CoordPanel origin="top" />
      </div>
    </div>
  );
}

type State = {
  id: string;
  label: string;
  x: number;
  y: number;
  accent?: boolean;
};

const states: State[] = [
  { id: 'pending', label: 'pending', x: 90, y: 175 },
  { id: 'running', label: 'running', x: 330, y: 175, accent: true },
  { id: 'done', label: 'done', x: 610, y: 75 },
  { id: 'failed', label: 'failed', x: 610, y: 175 },
  { id: 'waiting', label: 'waiting: iCloud or missing', x: 610, y: 275 },
];
const W = 130;
const H = 40;
const at = (id: string) => states.find((s) => s.id === id)!;

function Arrow({
  d,
  label,
  lx,
  ly,
  anchor = 'middle',
}: {
  d: string;
  label: string;
  lx: number;
  ly: number;
  anchor?: 'start' | 'middle' | 'end';
}) {
  return (
    <g>
      <path
        d={d}
        className="dg-line"
        strokeWidth="1.5"
        markerEnd="url(#dg-job-arrow)"
      />
      <text
        x={lx}
        y={ly}
        textAnchor={anchor}
        fontSize="11.5"
        className="dg-muted dg-halo"
      >
        {label}
      </text>
    </g>
  );
}

const transitions: { from: string; to: string; when: string }[] = [
  {
    from: 'pending',
    to: 'running',
    when: 'claimed in a transaction, one attempt counted',
  },
  {
    from: 'running',
    to: 'done',
    when: 'text, boxes and search text saved in one transaction',
  },
  {
    from: 'running',
    to: 'waiting',
    when: 'the image is only in iCloud, or the screenshot is gone',
  },
  {
    from: 'running',
    to: 'pending',
    when: 'the app quit mid-read: back on the next start, if attempts are left',
  },
  {
    from: 'running',
    to: 'failed',
    when: 'all three attempts used, so it can’t crash-loop the app',
  },
  {
    from: 'waiting',
    to: 'pending',
    when: 'you tap retry, the only time it may download from iCloud',
  },
  {
    from: 'done',
    to: 'pending',
    when: 'the screenshot was edited, or the pipeline key changed',
  },
];

/** The life of one OCR job in Glimpsed's SQLite queue. */
export function JobLifecycleDiagram() {
  const p = at('pending');
  const r = at('running');
  const d = at('done');
  const f = at('failed');
  const w = at('waiting');
  return (
    <div className="dg">
      <div className="dg-wide">
        <svg
          viewBox="0 0 720 350"
          className="dg-svg h-auto w-full"
          role="img"
          aria-label="Job states: pending, running, done, failed, waiting"
        >
          <defs>
            <marker
              id="dg-job-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" className="dg-arrow" />
            </marker>
          </defs>
          {/* pending → running, and back */}
          <Arrow
            d={`M${p.x + W / 2} ${p.y - 8} L${r.x - W / 2 - 2} ${r.y - 8}`}
            label="claim · attempt + 1"
            lx={(p.x + r.x) / 2}
            ly={p.y - 16}
          />
          <Arrow
            d={`M${r.x - W / 2} ${r.y + 10} L${p.x + W / 2 + 2} ${p.y + 10}`}
            label="quit mid-read, attempts left"
            lx={(p.x + r.x) / 2}
            ly={p.y + 28}
          />
          {/* running → done / failed / waiting */}
          <Arrow
            d={`M${r.x + W / 2} ${r.y - 12} C${r.x + 120} ${r.y - 12}, ${d.x - W / 2 - 70} ${d.y}, ${d.x - W / 2 - 2} ${d.y}`}
            label="read ok · one transaction"
            lx={470}
            ly={102}
          />
          <Arrow
            d={`M${r.x + W / 2} ${r.y} L${f.x - W / 2 - 2} ${f.y}`}
            label="3 attempts used"
            lx={470}
            ly={r.y - 7}
          />
          <Arrow
            d={`M${r.x + W / 2} ${r.y + 12} C${r.x + 120} ${r.y + 12}, ${w.x - W / 2 - 70} ${w.y}, ${w.x - W / 2 - 2} ${w.y}`}
            label="iCloud or missing"
            lx={470}
            ly={262}
          />
          {/* done → pending, over the top */}
          <Arrow
            d={`M${d.x} ${d.y - H / 2} C${d.x} ${10}, ${p.x} ${10}, ${p.x} ${p.y - H / 2 - 2}`}
            label="screenshot edited, or pipeline key changed"
            lx={350}
            ly={30}
          />
          {/* waiting → pending, under the bottom */}
          <Arrow
            d={`M${w.x} ${w.y + H / 2} C${w.x} ${345}, ${p.x} ${345}, ${p.x} ${p.y + H / 2 + 2}`}
            label="you tap retry (may download from iCloud)"
            lx={350}
            ly={334}
          />
          {states.map((s) => (
            <g key={s.id}>
              <rect
                x={s.x - (s.id === 'waiting' ? 85 : W / 2)}
                y={s.y - H / 2}
                width={s.id === 'waiting' ? 170 : W}
                height={H}
                rx="12"
                className={s.accent ? 'dg-accent-line' : 'dg-box'}
                strokeWidth={s.accent ? 2 : 1}
                style={
                  s.accent ? { fill: 'rgb(var(--accent) / 0.1)' } : undefined
                }
              />
              <text
                x={s.x}
                y={s.y + 4.5}
                textAnchor="middle"
                fontSize="13"
                fontWeight="600"
                className="dg-mono"
              >
                {s.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <ul className="dg-narrow space-y-2">
        {transitions.map((t) => (
          <li key={`${t.from}-${t.to}`} className="dg-node">
            <strong className="font-mono text-[0.8rem]">
              {t.from} → {t.to}
            </strong>
            <span>{t.when}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Word({ children, accent }: { children: ReactNode; accent?: boolean }) {
  return (
    <span
      className={`rounded-xl border px-3 py-1.5 font-mono text-base ${
        accent ? 'border-accent/50 bg-accent/10 text-fg' : 'border-line bg-bg'
      }`}
    >
      {children}
    </span>
  );
}

function Step({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5 text-[0.72rem] leading-tight text-muted">
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
      <span className="max-w-[9rem]">{children}</span>
    </span>
  );
}

/** What foldText does to a Vietnamese word, and what it leaves alone in Japanese. */
export function FoldingDiagram() {
  return (
    <div className="dg space-y-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Word>Đường</Word>
        <Step>decompose, drop accent marks, compose again</Step>
        <Word>Đuong</Word>
        <Step>map đ to d by hand, lowercase</Step>
        <Word accent>duong</Word>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Word>duong</Word>
        <Step>what you type folds the same way</Step>
        <Word accent>duong</Word>
        <span className="text-[0.8rem] text-muted">so the search matches</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-4">
        <Word>ガ</Word>
        <Step>voicing marks are kept</Step>
        <Word>ガ</Word>
        <span className="text-[0.8rem] text-muted">not カ</span>
      </div>
    </div>
  );
}
