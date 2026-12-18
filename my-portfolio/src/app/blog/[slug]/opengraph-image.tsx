import { OG_SIZE, ogFonts, postOg } from '@/lib/og';
import { getPost, posts } from '@/lib/posts';
import { ImageResponse } from 'next/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Blog post title card';
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = getPost((await params).slug)!;
  return new ImageResponse(await postOg(post), {
    ...size,
    fonts: await ogFonts(),
  });
}
