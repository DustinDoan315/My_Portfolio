import { withContentCollections } from '@content-collections/next';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Old URLs from the previous site, so indexed links don't 404.
  async redirects() {
    return [
      { source: '/projects/:path*', destination: '/apps', permanent: true },
      // The old filler posts are gone; send their URLs to the new blog.
      { source: '/blogs/:path*', destination: '/blog', permanent: true },
      { source: '/tools/:path*', destination: '/', permanent: true },
    ];
  },
};

// withContentCollections must stay the outermost wrapper.
export default withContentCollections(nextConfig);
