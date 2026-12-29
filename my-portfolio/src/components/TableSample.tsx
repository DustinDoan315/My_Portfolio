import type { App } from '@/content/apps';
import Link from 'next/link';
import { CopyButton } from './CopyButton';

const headings = ['Item', 'Qty', 'Unit price ($)'];
const rows = [
  ['Monitor arm', '1', '89.00'],
  ['Cable clip', '6', '2.50'],
  ['Desk lamp', '1', '39.00'],
];
const tsv = [headings, ...rows].map((row) => row.join('\t')).join('\n');

export function TableSample({
  demo,
  slug,
}: {
  demo: NonNullable<App['demo']>;
  slug: string;
}) {
  return (
    <section
      aria-labelledby="sample-heading"
      className="grid items-center gap-7 rounded-[28px] border border-line bg-surface p-5 sm:p-9 lg:grid-cols-2 lg:gap-12"
    >
      <div>
        <Link
          href={`/apps/${slug}`}
          className="font-mono text-xs uppercase tracking-[0.14em] text-accent hover:underline"
        >
          Copyshape for Mac →
        </Link>
        <h2
          id="sample-heading"
          className="mt-3 text-3xl font-semibold tracking-tight"
        >
          From screenshot to spreadsheet
        </h2>
        <p className="mt-3 leading-relaxed text-muted">
          Copy this sample and paste it into Numbers, Excel or Sheets. Each
          item, quantity and price lands in its own cell.
        </p>
        <a
          href={demo.href}
          className="mt-5 inline-flex rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg hover:opacity-85"
        >
          Convert your own screenshot ↗
        </a>
      </div>
      <div className="rounded-2xl bg-accent/10 p-3 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
          Sample output
          <CopyButton
            label="Copy table"
            copiedLabel="Table copied"
            value={tsv}
            className="rounded-full bg-surface px-3 py-2 text-accent hover:underline"
          />
        </div>
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table
            aria-label="Desk accessories"
            className="w-full text-right text-xs tabular-nums sm:text-sm"
          >
            <thead className="bg-surface-2 text-muted">
              <tr>
                {headings.map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className="p-2.5 font-medium first:text-left"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]} className="border-t border-line">
                  {row.map((cell, i) => (
                    <td key={headings[i]} className="p-2.5 first:text-left">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
