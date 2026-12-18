import { Container } from '@/components/Container';
import { PostGrid } from '@/components/blog/PostCard';
import { pageMetadata } from '@/lib/metadata';
import { allTags, postsForTag } from '@/lib/posts';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

type Props = { params: Promise<{ tag: string }> };

export const dynamicParams = false;
// Next needs at least one param; an unused placeholder 404s.
export const generateStaticParams = () => {
  const tags = allTags().map((t) => ({ tag: t.slug }));
  return tags.length > 0 ? tags : [{ tag: 'none' }];
};

const findTag = (slug: string) => allTags().find((t) => t.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tag = findTag((await params).tag);
  if (!tag) return {};
  return pageMetadata({
    title: `#${tag.tag}`,
    description: `Blog posts about ${tag.tag}.`,
    path: `/blog/tags/${tag.slug}`,
  });
}

export default async function TagPage({ params }: Props) {
  const tag = findTag((await params).tag);
  if (!tag) notFound();
  return (
    <Container className="pt-16 sm:pt-20">
      <Link href="/blog/tags" className="text-sm text-muted hover:text-fg">
        ← All topics
      </Link>
      <h1 className="mt-6 text-display">#{tag.tag}</h1>
      <p className="mt-4 text-lg text-muted">
        {tag.count} {tag.count === 1 ? 'post' : 'posts'}
      </p>
      <div className="mt-10">
        <PostGrid posts={postsForTag(tag.slug)} />
      </div>
    </Container>
  );
}
