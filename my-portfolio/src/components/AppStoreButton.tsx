import { appStoreUrl, googlePlayUrl, type App } from '@/content/apps';

function AppleGlyph() {
  return (
    <svg
      viewBox="0 0 384 512"
      className="h-4 w-4"
      fill="currentColor"
      aria-hidden
    >
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  );
}

export function AppStoreButton({ app }: { app: App }) {
  const url = appStoreUrl(app);
  const platform = app.platforms.includes('macOS')
    ? 'Mac App Store'
    : 'App Store';

  if (!url) {
    const label =
      app.status === 'live'
        ? `Available on the ${platform}` // TODO(content): add appStoreId
        : app.status === 'in-review'
          ? `Coming to the ${platform}`
          : 'In development';
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium text-muted">
        <AppleGlyph />
        {label}
      </span>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-85"
    >
      <AppleGlyph />
      View on the {platform}
    </a>
  );
}

function PlayGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="currentColor"
      aria-hidden
    >
      <path d="M3.6 1.8a1.5 1.5 0 0 0-.6 1.2v18a1.5 1.5 0 0 0 .6 1.2l10.1-10.2L3.6 1.8Zm11.5 8.8 2.8-2.8L5.6.7l9.5 9.9Zm0 2.8-9.5 9.9 12.3-7.1-2.8-2.8Zm6.2-2.7-2.4-1.4-3.1 3.1 3.1 3.1 2.4-1.4a1.7 1.7 0 0 0 0-3.4Z" />
    </svg>
  );
}

export function GooglePlayButton({ app }: { app: App }) {
  const url = googlePlayUrl(app);
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-85"
    >
      <PlayGlyph />
      Get it on Google Play
    </a>
  );
}
