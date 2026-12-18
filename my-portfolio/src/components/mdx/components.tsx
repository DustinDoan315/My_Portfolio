import { YouTubeEmbed } from '@/components/YouTubeEmbed';
import * as diagrams from '@/components/diagrams';
import { slugify } from '@/lib/slug';
import Link from 'next/link';
import {
  Children,
  isValidElement,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { CodeBlock } from './CodeBlock';
import { Figure, Screenshots } from './Figure';

/** Plain text of rendered MDX children, so ids match the ones built from the source. */
function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number')
        return String(child);
      if (isValidElement<{ children?: ReactNode }>(child))
        return textOf(child.props.children);
      return '';
    })
    .join('');
}

function heading(Tag: 'h2' | 'h3') {
  return function Heading({ children, ...props }: ComponentProps<'h2'>) {
    const id = slugify(textOf(children));
    return (
      <Tag id={id} {...props}>
        <a href={`#${id}`} className="heading-anchor">
          {children}
          <span aria-hidden className="heading-hash">
            #
          </span>
        </a>
      </Tag>
    );
  };
}

/** Everything a post's MDX can use. */
export const postComponents = {
  /** Same-site links stay client-side, others open a new tab. */
  a: ({ href = '', ...props }: ComponentProps<'a'>) =>
    href.startsWith('/') || href.startsWith('#') ? (
      <Link href={href} {...props} />
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props} />
    ),
  h2: heading('h2'),
  h3: heading('h3'),
  pre: CodeBlock,
  Figure,
  Screenshots,
  YouTube: YouTubeEmbed,
  ...diagrams,
};
