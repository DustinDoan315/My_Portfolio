import { ArrowDown, ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';

function Source({
  where,
  text,
  dim,
}: {
  where: ReactNode;
  text: string;
  dim?: boolean;
}) {
  return (
    <div
      className={`dg-node ${dim ? 'opacity-60' : 'border-accent/50 bg-accent/5'}`}
    >
      <strong className="font-mono text-[0.78rem]">{where}</strong>
      <span>“{text}”</span>
    </div>
  );
}

/** Inkly's camera text lived in three places, and only one of them reached the build. */
export function PurposeStringDiagram() {
  return (
    <div className="dg">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1.2fr)_auto_minmax(0,1fr)] sm:items-center">
        <div className="space-y-2">
          <Source
            dim
            where="app.json · ios.infoPlist"
            text="Allow Inkly to access your camera for taking photos."
          />
          <Source
            dim
            where="expo-camera plugin · cameraPermission"
            text="Allow $(PRODUCT_NAME) to access your camera for taking photos."
          />
          <div className="flex items-center gap-2 py-0.5 pl-3 text-[0.72rem] text-muted">
            <span className="h-px w-6 border-t border-dashed border-muted" />
            prebuild would copy these, but EAS skips it once ios/ is in git
          </div>
          <Source
            where="ios/InklyDailyVibes/Info.plist (committed)"
            text="the plugin’s version, written by an earlier prebuild"
          />
        </div>
        <div className="flex items-center justify-center gap-1.5 text-[0.72rem] text-muted sm:flex-col">
          <ArrowDown className="h-4 w-4 sm:hidden" aria-hidden />
          <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden />
          EAS builds from ios/
        </div>
        <div className="dg-node">
          <strong>The .ipa you submit</strong>
          <span>
            its Info.plist carries the committed text, whatever app.json says.
          </span>
        </div>
      </div>
    </div>
  );
}

/** One price change, four places that show it. */
export function PriceDriftDiagram() {
  const places = [
    {
      where: 'App Store Connect',
      what: 'what customers pay',
      price: '$7.99',
      note: 'changed Nov 21',
      ok: true,
    },
    {
      where: 'StoreKit configuration file',
      what: 'local testing in Xcode',
      price: '$7.99',
      note: 'changed that evening',
      ok: true,
    },
    {
      where: 'Sandbox',
      what: 'TestFlight and development builds',
      price: '$12.99',
      note: 'still the cached old price',
      ok: false,
    },
    {
      where: 'Review screenshot',
      what: 'attached to the purchase for App Review',
      price: '$7.99',
      note: 'retaken with a Debug-only price override',
      ok: true,
    },
  ];
  return (
    <div className="dg">
      <div className="mb-3 flex flex-wrap items-baseline gap-2 text-[0.8rem]">
        <strong>Copyshape Pro</strong>
        <span className="font-mono text-muted line-through">$12.99</span>
        <ArrowRight
          className="h-3.5 w-3.5 self-center text-muted"
          aria-hidden
        />
        <span className="font-mono">$7.99</span>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {places.map((p) => (
          <li
            key={p.where}
            className={`dg-node flex items-start justify-between gap-3 ${
              p.ok ? '' : 'border-review/60 bg-review/10'
            }`}
          >
            <div className="min-w-0">
              <strong>{p.where}</strong>
              <span>{p.what}</span>
              <span className={p.ok ? '' : '!text-fg'}>{p.note}</span>
            </div>
            <em
              className={`shrink-0 rounded-lg px-2 py-0.5 font-mono text-[0.85rem] not-italic ${
                p.ok ? 'bg-surface' : 'bg-review/20'
              }`}
            >
              {p.price}
            </em>
          </li>
        ))}
      </ul>
    </div>
  );
}
