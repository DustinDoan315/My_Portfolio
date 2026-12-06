import { site } from '@/content/site';
import { ArrowUpRight, Mail } from 'lucide-react';
import { CopyButton } from './CopyButton';

const handles: Record<string, string> = {
  GitHub: '@DustinDoan315',
  LinkedIn: 'in/dustin315',
  X: '@dustin_doan_315',
};

/**
 * Email with a copy button (mailto alone does nothing on machines
 * without a mail app), plus social links.
 */
export function ContactPanel() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/10 text-accent">
          <Mail className="h-5 w-5" aria-hidden />
        </div>
        <p className="mt-5 text-sm text-muted">Email, the fastest way</p>
        <p className="mt-1 break-all text-xl font-semibold tracking-tight sm:text-2xl">
          {site.email}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <CopyButton
            value={site.email}
            label="Copy email"
            copiedLabel="Copied to clipboard"
            className="rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg hover:opacity-85"
          />
          <a
            href={`mailto:${site.email}?subject=${encodeURIComponent('Hello from your portfolio')}`}
            className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium transition-colors hover:bg-surface-2"
          >
            Open mail app
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>
      <ul className="grid gap-3">
        {site.socials.map((s) => (
          <li key={s.href}>
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-5 py-4 transition-colors hover:border-fg/25"
            >
              <span>
                <span className="block font-medium">{s.label}</span>
                <span className="block text-sm text-muted">
                  {handles[s.label] ?? s.href}
                </span>
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg"
                aria-hidden
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
