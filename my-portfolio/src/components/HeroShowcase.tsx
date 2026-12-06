import type { App } from '@/content/apps';
import Image from 'next/image';
import Link from 'next/link';

const pose = [
  { className: 'z-10 -rotate-[7deg]', left: '0%', top: '2.5rem' },
  { className: 'z-20', left: '27%', top: '0rem' },
  { className: 'z-10 rotate-[7deg]', left: '54%', top: '2.5rem' },
];

/** Three real screenshots fanned out like phones on a desk. */
export function HeroShowcase({ apps }: { apps: App[] }) {
  const picks = apps
    .filter(
      (a) => a.screenshots.length && a.screenshotOrientation !== 'landscape'
    )
    .slice(0, 3);

  return (
    <div className="relative mx-auto h-[420px] w-full max-w-md sm:h-[480px]">
      {picks.map((app, i) => (
        <Link
          key={app.slug}
          href={`/apps/${app.slug}`}
          aria-label={app.name}
          className={`absolute w-[46%] transition-transform duration-500 hover:z-30 hover:-translate-y-3 ${pose[i].className}`}
          style={{ left: pose[i].left, top: pose[i].top }}
        >
          <Image
            src={app.screenshots[0]}
            alt={`${app.name} screenshot`}
            width={660}
            height={1435}
            sizes="220px"
            priority
            className="h-auto w-full rounded-[26px] border border-line shadow-[0_30px_60px_-20px_rgb(0_0_0/0.45)]"
          />
        </Link>
      ))}
    </div>
  );
}
