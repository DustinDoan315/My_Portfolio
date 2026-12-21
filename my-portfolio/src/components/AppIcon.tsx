import type { App } from '@/content/apps';
import Image from 'next/image';

/**
 * iOS-style app icon. Uses the real artwork when `app.icon` is set,
 * otherwise a flat placeholder in the app's colour carrying its initial. macOS icons
 * (`iconHasShape`) are drawn as-is, without the iOS mask.
 * Corner radius ≈ 22.37% of the side, matching the iOS mask.
 */
export function AppIcon({
  app,
  size = 96,
  priority = false,
}: {
  app: App;
  size?: number;
  priority?: boolean;
}) {
  const style = { width: size, height: size, borderRadius: size * 0.2237 };
  const base =
    'relative shrink-0 overflow-hidden ring-1 ring-inset ring-black/10 dark:ring-white/10';

  if (app.icon && app.iconHasShape) {
    // macOS artwork brings its own rounded shape, padding and shadow.
    return (
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <Image
          src={app.icon}
          alt=""
          fill
          sizes={`${size}px`}
          priority={priority}
          className="object-contain"
        />
      </div>
    );
  }

  if (app.icon) {
    return (
      <div className={base} style={style}>
        <Image
          src={app.icon}
          alt=""
          fill
          sizes={`${size}px`}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${base} flex items-center justify-center font-semibold`}
      style={{
        ...style,
        background: app.tint[0],
        color: app.tintIsLight ? '#1d1d1f' : '#ffffff',
        fontSize: size * 0.42,
        letterSpacing: '-0.04em',
      }}
      aria-hidden
    >
      {app.name.charAt(0)}
    </div>
  );
}
