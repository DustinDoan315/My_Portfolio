'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** Header link that marks the section you're in. */
export function NavLink({
  href,
  children,
  className = '',
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname() ?? '/';
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`-my-2 whitespace-nowrap py-3 transition-colors hover:text-fg ${
        active ? 'font-medium text-fg' : ''
      } ${className}`}
    >
      {children}
    </Link>
  );
}
