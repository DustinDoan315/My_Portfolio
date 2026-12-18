import { Container } from '@/components/Container';
import { TagList } from '@/components/TagList';
import { pageMetadata } from '@/lib/metadata';
import { allTags } from '@/lib/posts';
import Link from 'next/link';

export const metadata = {
  ...pageMetadata({
    title: 'Blog topics',
    description: 'Every topic on the blog, from Swift and Expo to App Review.',
    path: '/blog/tags',
  }),
  // Keep the empty page out of search until there are published posts.
  ...(allTags().length === 0 && { robots: { index: false } }),
};

export default function TagsPage() {
  const tags = allTags();
  return (
    <Container className="pt-16 sm:pt-20">
      <Link href="/blog" className="text-sm text-muted hover:text-fg">
        ← All posts
      </Link>
      <h1 className="mt-6 text-display">Browse by topic</h1>
      {tags.length > 0 ? (
        <TagList tags={tags} className="mt-10" />
      ) : (
        <p className="mt-6 text-lg text-muted">No topics yet.</p>
      )}
    </Container>
  );
}
