import { getApp, type App } from '@/content/apps';
import { featuredProjects, type FeaturedProject } from '@/content/oss';
import type { Post } from '@/lib/posts';
import Image from 'next/image';
import { customCovers } from './covers';

type CoverPost = Pick<
  Post,
  'slug' | 'tags' | 'app' | 'apps' | 'project' | 'cover' | 'coverAlt'
>;

/** Flat cover colours. Every cover is one solid colour, never a gradient. */
const INK = '#18181b';
const ACCENT = '#4f46e5';

/** The featured open-source project a post is about, by name. */
function coverProject(post: CoverPost): FeaturedProject | undefined {
  const name = post.project?.toLowerCase();
  return name
    ? featuredProjects.find((p) => p.name.toLowerCase() === name)
    : undefined;
}

/** The apps a post is about: its own app first, then any extra ones. */
export function coverApps(post: CoverPost): App[] {
  const slugs = [post.app, ...post.apps].filter(
    (s, i, all): s is string => !!s && all.indexOf(s) === i
  );
  return slugs.map(getApp).filter((a): a is App => !!a);
}

/**
 * A post's cover at 1200×630 (the share-card shape). Uses `cover` from the
 * front matter when set, then a hand-built cover from ./covers for its slug.
 * Otherwise it is generated from real assets only, on one solid colour: the
 * app's icon and App Store screenshots, the icons of every app the post
 * covers, an open-source project's mark and install line, or the post's first
 * tag. Sizes use container units, so the same cover is a list thumbnail or a
 * page header without changing its layout.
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

  // A hand-built cover for a post whose subject has no app or project assets.
  const Custom = customCovers[post.slug];
  if (Custom) {
    return (
      <div className={frame} aria-hidden>
        <Custom />
      </div>
    );
  }

  const apps = coverApps(post);
  const [first] = apps;

  // An open-source project and no app: its mark, name and tagline on the
  // left, its install command on the right, in the colours of the mark.
  const project = apps.length === 0 ? coverProject(post) : undefined;
  if (project) {
    return (
      <div className={frame} style={{ background: '#0b0e12' }} aria-hidden>
        <div className="absolute left-[7cqw] top-1/2 flex w-[44cqw] -translate-y-1/2 flex-col gap-[2.4cqw]">
          <div className="flex aspect-square w-[15cqw] items-center justify-center rounded-[22.37%] bg-[#161b22] ring-1 ring-inset ring-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.icon.dark ?? project.icon.light}
              alt=""
              className="h-[62%] w-[62%]"
            />
          </div>
          <div className="text-white">
            <p className="text-[4.6cqw] font-bold leading-none tracking-tight">
              {project.name}
            </p>
            <p className="mt-[1cqw] text-[2.3cqw] leading-tight text-white/70">
              {project.tagline}
            </p>
          </div>
        </div>
        {project.install && (
          <div className="absolute right-[6cqw] top-1/2 w-[38cqw] -translate-y-1/2 overflow-hidden rounded-[2cqw] bg-[#161b22] font-mono text-[1.6cqw] leading-relaxed text-white/90 ring-1 ring-white/10">
            <div className="flex gap-[0.8cqw] border-b border-white/10 px-[2cqw] py-[1.4cqw]">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-[1.2cqw] w-[1.2cqw] rounded-full bg-white/20"
                />
              ))}
            </div>
            <p className="px-[2cqw] py-[2cqw]">
              <span className="text-[#9db6de]">$ </span>
              {project.install}
            </p>
          </div>
        )}
      </div>
    );
  }

  // One app with screenshots: icon and name on the left, two screenshots on the right.
  if (apps.length === 1 && first.screenshots.length >= 2) {
    const light = !!first.tintIsLight;
    const shots = first.screenshots.slice(0, 2);
    return (
      <div className={frame} style={{ background: first.tint[0] }} aria-hidden>
        <div className="absolute left-[7cqw] top-1/2 flex -translate-y-1/2 flex-col gap-[2.4cqw]">
          <CoverIcon
            app={first}
            size="15cqw"
            priority={priority}
            onLight={light}
          />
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
            className="absolute top-[7cqw] w-[21cqw] overflow-hidden rounded-[2.2cqw] ring-1 ring-black/15"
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
    const background =
      apps.length === 1 && !first.tintIsLight ? first.tint[0] : INK;
    const size = apps.length > 4 ? '12.5cqw' : '15cqw';
    return (
      <div className={frame} style={{ background }} aria-hidden>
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

  // No app and no project: the first tag, set large.
  return (
    <div className={frame} style={{ background: ACCENT }} aria-hidden>
      <div className="absolute inset-0 flex items-end p-[6cqw]">
        <span className="font-mono text-[8cqw] font-semibold leading-none tracking-tight text-white">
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
  onLight = false,
}: {
  app: App;
  size: string;
  priority: boolean;
  /** The cover is a light colour, so the outline is dark. */
  onLight?: boolean;
}) {
  // A thin solid outline keeps an icon apart from a cover of the same colour.
  const outline = onLight ? 'ring-black/10' : 'ring-white/25';
  if (!app.icon) {
    return (
      <div
        className={`flex aspect-square items-center justify-center rounded-[22.37%] font-semibold ring-[0.35cqw] ${outline}`}
        style={{
          width: size,
          background: app.tint[0],
          color: app.tintIsLight ? '#1d1d1f' : '#ffffff',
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
          : `overflow-hidden rounded-[22.37%] ring-[0.35cqw] ${outline}`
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
