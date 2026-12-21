import { ArrowDown, ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Flow } from './Flow';

/**
 * Diagrams for the Freespan post. Each one restates what the post says about
 * the code in DustinDoan315/freespan at 41da780; nothing here adds a claim.
 */

function Tag({ children }: { children: ReactNode }) {
  return (
    <em className="mb-1 block font-mono text-[0.68rem] not-italic uppercase tracking-wider text-accent">
      {children}
    </em>
  );
}

function Down() {
  return (
    <div className="flex justify-center py-1.5">
      <ArrowDown className="h-4 w-4 text-muted" aria-hidden />
    </div>
  );
}

/** One catalog file feeds both clients; one fixture file tests both geometry engines. */
export function FreespanLayersDiagram() {
  return (
    <div className="dg">
      <div className="dg-node border-accent/50 bg-accent/5 text-center">
        <Tag>shared</Tag>
        <strong>shared/catalog.json</strong>
        <span>11 products, each with an id, a revision and its size in cm</span>
      </div>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <div>
          <Down />
          <div className="dg-node">
            <Tag>swift package</Tag>
            <strong>FitCore</strong>
            <span>
              Desk, fit checks, free space, auto arrange. Plain Foundation, no
              UIKit or RealityKit.
            </span>
          </div>
          <Down />
          <div className="dg-node">
            <Tag>ios 17+</Tag>
            <strong>SwiftUI + RealityKit app</strong>
            <span>
              Reads FitCore, draws it in an ARView. Converts cm to metres only
              here.
            </span>
          </div>
        </div>
        <div>
          <Down />
          <div className="dg-node">
            <Tag>node script</Tag>
            <strong>shared/build-web.cjs</strong>
            <span>Writes the 8 web products into ui-mockup/catalog.js</span>
          </div>
          <Down />
          <div className="dg-node">
            <Tag>browser</Tag>
            <strong>Three.js demo</strong>
            <span>
              geometry.js does the same fit and drag checks in JavaScript, and
              exports layouts for iOS.
            </span>
          </div>
        </div>
      </div>
      <div className="mt-4 rounded-xl border border-dashed border-line px-3 py-2.5 text-center text-[0.8rem] text-muted">
        <span className="font-mono text-[0.75rem] text-fg">
          tests/desk-cases.json
        </span>{' '}
        is read by both <span className="dg-chip">swift test</span> and{' '}
        <span className="dg-chip">node --test</span>, so the two engines must
        agree on every fixture.
      </div>
    </div>
  );
}

/** What happens between a finger moving and a model moving. */
export function DragDiagram() {
  return (
    <Flow
      steps={[
        { title: 'Finger position', detail: 'a point on the screen' },
        {
          title: 'Ray from the camera',
          detail: 'ARView.ray(through:), converted into desk space',
        },
        {
          title: 'Hit the desk plane',
          detail: 'y = 0 only, never a model. Gives x and z in cm.',
          accent: true,
        },
        {
          title: 'Desk.move',
          detail: 'Sweep x, then z. Stop at the first edge or item.',
          accent: true,
        },
        {
          title: 'Entity position',
          detail: 'cm ÷ 100, set on the item’s node',
        },
      ]}
      edges={['', 'origin + t·direction', 'Point', 'clear centre']}
    />
  );
}

/**
 * Growing every block by half the moving item's size turns
 * "does this rectangle overlap anything?" into "is this point inside anything?".
 */
export function GrowBlocksDiagram() {
  // Desk 140 × 70 drawn at 2 px per cm, offset (20, 34).
  const s = 2;
  const ox = 20;
  const oy = 34;
  const desk = { w: 140, d: 70 };
  const block = { l: 40, r: 75, b: 10, f: 40 }; // a reserved area
  const item = { w: 20, d: 14 };
  const centre = { x: 98, z: 30 };
  const R = (l: number, b: number, w: number, d: number) => ({
    x: ox + l * s,
    y: oy + b * s,
    width: w * s,
    height: d * s,
  });
  const grown = {
    l: block.l - item.w / 2,
    b: block.b - item.d / 2,
    w: block.r - block.l + item.w,
    d: block.f - block.b + item.d,
  };
  const inner = {
    l: item.w / 2,
    b: item.d / 2,
    w: desk.w - item.w,
    d: desk.d - item.d,
  };

  const panel = (title: string, body: ReactNode) => (
    <svg
      viewBox="0 0 320 200"
      className="dg-svg h-auto w-full max-w-[340px]"
      aria-hidden
    >
      <text x="160" y="18" textAnchor="middle" fontSize="13" fontWeight="600">
        {title}
      </text>
      <rect {...R(0, 0, desk.w, desk.d)} rx="6" className="dg-panel" />
      {body}
    </svg>
  );

  const before = panel(
    'Item vs. every block',
    <>
      <rect
        {...R(block.l, block.b, block.r - block.l, block.f - block.b)}
        rx="3"
        className="dg-box"
        strokeWidth="1.5"
      />
      <text
        x={ox + ((block.l + block.r) / 2) * s}
        y={oy + ((block.b + block.f) / 2) * s + 4}
        textAnchor="middle"
        fontSize="11"
        className="dg-muted"
      >
        reserved
      </text>
      <rect
        {...R(centre.x - item.w / 2, centre.z - item.d / 2, item.w, item.d)}
        rx="3"
        className="dg-accent-line"
        strokeWidth="2"
        style={{ fill: 'rgb(var(--accent) / 0.15)' }}
      />
      <text
        x={ox + centre.x * s}
        y={oy + (centre.z + item.d / 2) * s + 15}
        textAnchor="middle"
        fontSize="11"
        className="dg-mono dg-muted"
      >
        20 × 14 cm item
      </text>
      <text
        x="160"
        y="192"
        textAnchor="middle"
        fontSize="11"
        className="dg-muted"
      >
        rectangle against rectangle, per block
      </text>
    </>
  );

  const after = panel(
    'Centre point vs. grown blocks',
    <>
      <rect
        {...R(inner.l, inner.b, inner.w, inner.d)}
        rx="3"
        className="dg-line"
        strokeDasharray="4 4"
      />
      <rect
        {...R(block.l, block.b, block.r - block.l, block.f - block.b)}
        rx="3"
        className="dg-box"
        strokeWidth="1.5"
      />
      <rect
        {...R(grown.l, grown.b, grown.w, grown.d)}
        rx="5"
        className="dg-line"
        strokeDasharray="4 4"
      />
      <text
        x={ox + (grown.l + 2) * s}
        y={oy + (grown.b - 1.5) * s}
        fontSize="10"
        className="dg-mono dg-muted"
      >
        +10 / +7 cm
      </text>
      <circle
        cx={ox + centre.x * s}
        cy={oy + centre.z * s}
        r="4.5"
        className="dg-accent-fill"
      />
      <text
        x={ox + centre.x * s + 8}
        y={oy + centre.z * s + 4}
        fontSize="11"
        className="dg-mono"
      >
        centre
      </text>
      <text
        x="160"
        y="192"
        textAnchor="middle"
        fontSize="11"
        className="dg-muted"
      >
        clear if the point is outside every dashed box
      </text>
    </>
  );

  return (
    <div className="dg">
      <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="flex justify-center">{before}</div>
        <div className="flex justify-center">
          <ArrowRight
            className="h-4 w-4 rotate-90 text-muted sm:rotate-0"
            aria-hidden
          />
        </div>
        <div className="flex justify-center">{after}</div>
      </div>
    </div>
  );
}

/** Where Freespan keeps things, and what can leave the phone. */
export function FreespanStorageDiagram() {
  const file = (path: string, detail: string) => (
    <li className="flex flex-col gap-0.5 py-1.5 sm:flex-row sm:items-baseline sm:gap-3">
      <span className="shrink-0 font-mono text-[0.75rem] text-fg">{path}</span>
      <span className="text-[0.75rem] text-muted">{detail}</span>
    </li>
  );
  return (
    <div className="dg space-y-3">
      <div className="dg-node">
        <Tag>on the phone, written by the app</Tag>
        <ul className="mt-1 divide-y divide-line">
          {file(
            'Documents/FitSpot-library-v2.json',
            'every saved desk, written atomically'
          )}
          {file(
            'Application Support/Imports/<UUID>/item.json',
            'one of your own items: name, category, shape, size'
          )}
          {file(
            '…/<UUID>/thumb.png, size.jpg',
            'optional photo and the size crop you chose to keep'
          )}
        </ul>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="dg-node">
          <Tag>leaves only when you share it</Tag>
          <strong>Layout JSON</strong>
          <span>
            <code>catalog:Plant@1</code> and <code>import:&lt;UUID&gt;</code>{' '}
            references, sizes in cm. No item names, photos or links.
          </span>
        </div>
        <div className="dg-node">
          <Tag>not in the app</Tag>
          <strong>No account, no server</strong>
          <span>
            No sign-in screen, no upload, no analytics call. Size screenshots
            are read on the phone with Vision.
          </span>
        </div>
      </div>
    </div>
  );
}
