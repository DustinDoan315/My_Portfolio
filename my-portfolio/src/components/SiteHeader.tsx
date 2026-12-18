import { nav, site } from '@/content/site';
import { showBlogInNav } from '@/lib/posts';
import Image from 'next/image';
import Link from 'next/link';
import { Container } from './Container';
import { NavLink } from './NavLink';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/70 backdrop-blur-xl backdrop-saturate-150">
      <Container className="flex h-14 items-center justify-between gap-4">
        <Link
          href="/"
          aria-label={site.name}
          className="-my-2 inline-flex shrink-0 items-center gap-2.5 py-3 text-[15px] font-semibold tracking-tight"
        >
          <Image
            src={site.avatar}
            alt=""
            width={28}
            height={28}
            className="rounded-full ring-1 ring-line"
          />
          <span className="hidden sm:inline">{site.name}</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-muted sm:gap-6">
          {nav
            .filter((item) => item.href !== '/contact')
            .filter((item) => showBlogInNav || item.href !== '/blog')
            .map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                className={
                  showBlogInNav && item.href === '/open-source'
                    ? 'hidden sm:inline'
                    : undefined
                }
              >
                {item.label}
              </NavLink>
            ))}
          <Link
            href="/contact"
            className="rounded-full bg-fg px-3.5 py-1.5 text-sm font-medium text-bg transition-opacity hover:opacity-80"
          >
            Contact
          </Link>
        </nav>
      </Container>
    </header>
  );
}
