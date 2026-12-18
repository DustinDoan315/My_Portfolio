import { apps } from '@/content/apps';
import { site } from '@/content/site';
import { allTags, posts } from '@/lib/posts';
import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path}`;
  const staticPages = ['', '/apps', '/open-source', '/about', '/contact'].map(
    (p) => ({
      url: url(p),
      changeFrequency: 'monthly' as const,
      priority: p === '' ? 1 : 0.8,
    })
  );

  const appPages = apps.flatMap((app) => [
    {
      url: url(`/apps/${app.slug}`),
      changeFrequency: 'monthly' as const,
      priority: app.status === 'live' ? 0.9 : 0.5,
    },
    {
      url: url(`/apps/${app.slug}/support`),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
    // Draft privacy pages are noindex, so keep them out of the sitemap.
    ...(app.privacy.reviewed
      ? [
          {
            url: url(`/apps/${app.slug}/privacy`),
            changeFrequency: 'yearly' as const,
            priority: 0.3,
          },
        ]
      : []),
  ]);

  // Drafts are noindex, so only published posts (and the blog index once it
  // has any) go in the sitemap.
  const published = posts.filter((p) => !p.draft);
  const blogPages = published.length
    ? [
        {
          url: url('/blog'),
          lastModified: published[0].updated ?? published[0].date,
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        },
        ...published.map((p) => ({
          url: url(`/blog/${p.slug}`),
          lastModified: p.updated ?? p.date,
          changeFrequency: 'yearly' as const,
          priority: 0.7,
        })),
        ...allTags(published).map((t) => ({
          url: url(`/blog/tags/${t.slug}`),
          changeFrequency: 'weekly' as const,
          priority: 0.4,
        })),
      ]
    : [];

  return [...staticPages, ...blogPages, ...appPages];
}
