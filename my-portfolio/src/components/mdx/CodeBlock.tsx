'use client';

import { Check, Copy } from 'lucide-react';
import { useRef, useState, type ComponentProps } from 'react';

const LANGUAGES: Record<string, string> = {
  bash: 'Shell',
  sh: 'Shell',
  shell: 'Shell',
  swift: 'Swift',
  ts: 'TypeScript',
  tsx: 'TSX',
  js: 'JavaScript',
  jsx: 'JSX',
  json: 'JSON',
  sql: 'SQL',
  xml: 'XML',
  yaml: 'YAML',
  yml: 'YAML',
  kotlin: 'Kotlin',
  mdx: 'MDX',
  text: 'Text',
  plaintext: 'Text',
};

/**
 * Code blocks in posts: a header with the language and a copy button above
 * the highlighted <pre> from rehype-pretty-code.
 */
export function CodeBlock(
  props: ComponentProps<'pre'> & { 'data-language'?: string }
) {
  const pre = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const lang = props['data-language'];
  const label = lang ? (LANGUAGES[lang] ?? lang) : undefined;

  async function copy() {
    const node = pre.current;
    if (!node) return;
    const lines = node.querySelectorAll('[data-line]');
    const text = lines.length
      ? Array.from(lines, (l) => l.textContent ?? '').join('\n')
      : (node.textContent ?? '');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (insecure context): leave the text selectable.
    }
  }

  const Icon = copied ? Check : Copy;
  return (
    <div className="code-block">
      <div className="code-head">
        <span>{label ?? 'Code'}</span>
        <button type="button" onClick={copy} className="code-copy">
          <Icon
            className={`h-3.5 w-3.5 ${copied ? 'text-live' : ''}`}
            aria-hidden
          />
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre ref={pre} {...props} />
    </div>
  );
}
