import { getApp, type App } from '@/content/apps';
import type { Post } from '@/lib/posts';
import Image from 'next/image';

type CoverPost = Pick<
  Post,
  'slug' | 'tags' | 'app' | 'apps' | 'cover' | 'coverAlt'
>;

/** The apps a post is about: its own app first, then any extra ones. */
export function coverApps(post: CoverPost): App[] {
  const slugs = [post.app, ...post.apps].filter(
    (s, i, all): s is string => !!s && all.indexOf(s) === i
  );
  return slugs.map(getApp).filter((a): a is App => !!a);
}

/**
 * A post's cover at 1200×630 (the share-card shape). Uses `cover` from the
 * front matter when set. Otherwise it is generated from real assets only:
 * the app's icon and App Store screenshots, the icons of every app the post
 * covers, or the post's first tag. Sizes use container units, so the same
 * cover is a list thumbnail or a page header without changing its layout.
 */
export function PostCover({
  post,
  priority = false,
  sizes = '(min-width: 1024px) 640px, 100vw',
  className = '',
}: {
  post: CoverPost;
  priority?: boolean;
  /** Rendered width of the cover, for next/image. */
  sizes?: string;
  className?: string;
}) {
  const frame = `relative aspect-[1200/630] w-full overflow-hidden [container-type:inline-size] ${className}`;

  if (post.cover) {
    return (
      <div className={`${frame} bg-surface-2`}>
        <Image
          src={post.cover}
          alt={post.coverAlt ?? ''}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }

  const apps = coverApps(post);
  const [first] = apps;

  // One app with screenshots: icon and name on the left, two screenshots on the right.
  if (apps.length === 1 && first.screenshots.length >= 2) {
    const [from, to] = first.tint;
    const light = !!first.tintIsLight;
    const shots = first.screenshots.slice(0, 2);
    return (
      <div
        className={frame}
        style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
        aria-hidden
      >
        <Dots light={light} />
        <div className="absolute left-[7cqw] top-1/2 flex -translate-y-1/2 flex-col gap-[2.4cqw]">
          <CoverIcon app={first} size="15cqw" priority={priority} />
          <div className={light ? 'text-[#1d1d1f]' : 'text-white'}>
            <p className="text-[4.6cqw] font-bold leading-none tracking-tight">
              {first.name}
            </p>
            <p className="mt-[1cqw] text-[2.3cqw] leading-tight opacity-75">
              {first.subtitle}
            </p>
          </div>
        </div>
        {shots.map((src, i) => (
          <div
            key={src}
            className="absolute top-[7cqw] w-[21cqw] overflow-hidden rounded-[2.2cqw] shadow-[0_2cqw_5cqw_-1cqw_rgb(0_0_0/0.35)] ring-1 ring-black/10"
            style={{
              right: i === 0 ? '29cqw' : '6cqw',
              transform: `rotate(${i === 0 ? -5 : 4}deg) translateY(${i === 0 ? 3 : 0}cqw)`,
            }}
          >
            <Image
              src={src}
              alt=""
              width={660}
              height={1435}
              sizes="(min-width: 1024px) 220px, 25vw"
              priority={priority}
              className="block h-auto w-full"
            />
          </div>
        ))}
      </div>
    );
  }

  // Several apps, or one without screenshots: a row of their icons.
  if (apps.length > 0) {
    const [from, to] =
      apps.length === 1 && !first.tintIsLight
        ? first.tint
        : ['#312e81', '#9d174d'];
    const size = apps.length > 4 ? '12.5cqw' : '15cqw';
    return (
      <div
        className={frame}
        style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
        aria-hidden
      >
        <Dots />
        {/* cqw resolves against an ancestor container, so spacing lives on an inner element. */}
        <div className="absolute inset-0 flex items-center justify-center gap-[3cqw]">
          {apps.map((app, i) => (
            <div
              key={app.slug}
              className="relative"
              style={{ transform: `translateY(${i % 2 ? 3 : -3}cqw)` }}
            >
              <CoverIcon app={app} size={size} priority={priority} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // No app: the first tag, set large.
  return (
    <div
      className={frame}
      style={{ background: 'linear-gradient(135deg, #4f46e5, #db2777)' }}
      aria-hidden
    >
      <Dots />
      <div className="absolute inset-0 flex items-end p-[6cqw]">
        <span className="font-mono text-[8cqw] font-semibold leading-none tracking-tight text-white/90">
          #{post.tags[0] ?? 'notes'}
        </span>
      </div>
    </div>
  );
}

function CoverIcon({
  app,
  size,
  priority,
}: {
  app: App;
  size: string;
  priority: boolean;
}) {
  if (!app.icon) {
    const [from, to] = app.tint;
    return (
      <div
        className="flex aspect-square items-center justify-center rounded-[22.37%] font-semibold text-white shadow-[0_1.5cqw_4cqw_-1cqw_rgb(0_0_0/0.4)]"
        style={{
          width: size,
          background: `linear-gradient(145deg, ${from}, ${to})`,
          fontSize: `calc(${size} * 0.42)`,
        }}
      >
        {app.name.charAt(0)}
      </div>
    );
  }
  return (
    <div
      className={`relative aspect-square ${
        app.iconHasShape
          ? ''
          : 'overflow-hidden rounded-[22.37%] shadow-[0_1.5cqw_4cqw_-1cqw_rgb(0_0_0/0.4)] ring-1 ring-inset ring-black/10'
      }`}
      style={{ width: size }}
    >
      <Image
        src={app.icon}
        alt=""
        fill
        sizes="(min-width: 1024px) 160px, 20vw"
        priority={priority}
        className={app.iconHasShape ? 'object-contain' : 'object-cover'}
      />
    </div>
  );
}

/** A soft dot grid that fades out to the right. */
function Dots({ light = false }: { light?: boolean }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 [background-size:2.4cqw_2.4cqw] [mask-image:linear-gradient(110deg,black,transparent_70%)]"
      style={{
        backgroundImage: `radial-gradient(${
          light ? 'rgb(0 0 0 / 0.12)' : 'rgb(255 255 255 / 0.22)'
        } 0.18cqw, transparent 0.2cqw)`,
      }}
    />
  );
}
