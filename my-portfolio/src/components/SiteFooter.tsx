import { nav, site } from '@/content/site';
import { showBlogInNav } from '@/lib/posts';
import Link from 'next/link';
import { Container } from './Container';

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line py-10 text-sm text-muted">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-semibold text-fg">{site.name}</p>
          <p className="mt-1">
            {site.role} · {site.location}
          </p>
          <p className="mt-4">
            © {new Date().getFullYear()} {site.legalName}. All rights reserved.
          </p>
        </div>
        <div className="flex gap-12">
          <ul className="space-y-2">
            {nav
              .filter((item) => showBlogInNav || item.href !== '/blog')
              .map((item) => (
                <li key={item.href}>
                  <Link className="hover:text-fg" href={item.href}>
                    {item.label}
                  </Link>
                </li>
              ))}
          </ul>
          <ul className="space-y-2">
            {site.socials.map((s) => (
              <li key={s.href}>
                <a
                  className="hover:text-fg"
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
