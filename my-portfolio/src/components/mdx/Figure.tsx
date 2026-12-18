import Image from 'next/image';
import type { ReactNode } from 'react';
import { Zoom } from './Zoom';

type ImageFigureProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: ReactNode;
  /** `phone` keeps a portrait screenshot narrow. */
  size?: 'content' | 'phone';
  children?: never;
};

type DiagramFigureProps = {
  /** Describes the diagram for screen readers and the zoom button. */
  label: string;
  caption?: ReactNode;
  children: ReactNode;
  src?: never;
};

/**
 * A figure in a post: an image or a diagram, a caption, and click-to-zoom.
 *
 * ```mdx
 * <Figure src="/blog/my-post/flow.png" alt="…" width={1600} height={900} caption="…" />
 * <Figure label="…" caption="…"><BridgeDiagram /></Figure>
 * ```
 */
export function Figure(props: ImageFigureProps | DiagramFigureProps) {
  if (props.src !== undefined) {
    const { src, alt, width, height, caption, size = 'content' } = props;
    return (
      <figure className="post-figure">
        <div
          className={`overflow-hidden rounded-2xl border border-line bg-surface ${
            size === 'phone' ? 'mx-auto max-w-[280px]' : ''
          }`}
        >
          <Zoom
            label={alt}
            kind="image"
            zoomed={
              <Image
                src={src}
                alt={alt}
                width={width}
                height={height}
                sizes="100vw"
                className="h-auto max-h-full w-auto max-w-full rounded-xl object-contain"
              />
            }
          >
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              sizes={
                size === 'phone' ? '280px' : '(min-width: 768px) 736px, 100vw'
              }
              className="block h-auto w-full"
            />
          </Zoom>
        </div>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
    );
  }

  const { label, caption, children } = props;
  return (
    <figure className="post-figure">
      <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <Zoom label={label} kind="diagram">
          {children}
        </Zoom>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/**
 * Portrait screenshots side by side, each one zoomable.
 *
 * ```mdx
 * <Screenshots caption="…" images={[{ src: '/apps/glimpsed/1.webp', alt: '…' }]} />
 * ```
 */
export function Screenshots({
  images,
  caption,
}: {
  images: { src: string; alt: string; width?: number; height?: number }[];
  caption?: ReactNode;
}) {
  return (
    <figure className="post-figure">
      <div
        className={`grid gap-3 sm:gap-4 ${
          images.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'
        } mx-auto ${images.length < 3 ? 'max-w-[34rem]' : ''}`}
      >
        {images.map(({ src, alt, width = 660, height = 1435 }) => (
          <div
            key={src}
            className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm sm:rounded-2xl"
          >
            <Zoom
              label={alt}
              kind="image"
              zoomed={
                <Image
                  src={src}
                  alt={alt}
                  width={width}
                  height={height}
                  sizes="100vw"
                  className="h-auto max-h-full w-auto max-w-full rounded-xl object-contain"
                />
              }
            >
              <Image
                src={src}
                alt={alt}
                width={width}
                height={height}
                sizes="(min-width: 768px) 270px, 45vw"
                className="block h-auto w-full"
              />
            </Zoom>
          </div>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
