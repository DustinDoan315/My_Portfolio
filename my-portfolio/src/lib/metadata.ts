import { site } from '@/content/site';
import type { Metadata } from 'next';

/**
 * Per-page metadata with a canonical URL and a complete Open Graph block.
 *
 * Next.js replaces a parent's `openGraph` object instead of merging it, so a
 * page that sets only `title` would share the home page's card and URL. Every
 * page goes through this helper so its share card and canonical match it.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = 'website',
  publishedTime,
  modifiedTime,
  tags,
  absoluteTitle = false,
  image = '/opengraph-image',
}: {
  title: string;
  description: string;
  path: `/${string}` | '/';
  type?: 'website' | 'article';
  publishedTime?: Date;
  modifiedTime?: Date;
  tags?: string[];
  /** Skip the "· Dustin Doan" title template (used by the home page). */
  absoluteTitle?: boolean;
  /**
   * Share card for pages without their own `opengraph-image` file. A page
   * that sets `openGraph` loses the card it would inherit, so it is set here.
   * Pages with their own image file pass its path here too.
   */
  image?: `/${string}`;
}): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt: site.name }];
  const shareTitle = absoluteTitle ? title : `${title} · ${site.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      title: shareTitle,
      description,
      url: path,
      siteName: site.name,
      locale: 'en_US',
      images,
      ...(type === 'article' && {
        publishedTime: publishedTime?.toISOString(),
        modifiedTime: (modifiedTime ?? publishedTime)?.toISOString(),
        authors: [site.url],
        tags,
      }),
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description,
      creator: '@dustin_doan_315',
      images,
    },
  };
}
