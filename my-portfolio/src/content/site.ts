export const site = {
  name: 'Dustin Doan',
  /** Legal name, as on the App Store seller line. Used for copyright. */
  legalName: 'Doan Khanh Dong',
  handle: 'DustinDoan315',
  role: 'iOS & React Native developer',
  headline: 'I build apps for iPhone and Mac.',
  /** Sentence used in meta descriptions and the Person JSON-LD. */
  description:
    'Explore Dustin Doan’s iPhone, Mac and Android apps, try a screenshot converter and read the engineering notes behind each release.',
  intro:
    'I’m Dustin Doan, an indie developer in Hồ Chí Minh City. I use Swift and React Native to make everyday tasks easier, from finding a lost screenshot to fitting a sofa through a door.',
  // Production URL. Set NEXT_PUBLIC_SITE_URL to swap in a custom domain.
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dustindoan.vercel.app'
  ).replace(/\/$/, ''),
  email: 'doankhanhdong3105@gmail.com',
  // TODO(content): confirm public support address (alias recommended).
  supportEmail: 'doankhanhdong3105@gmail.com',
  location: 'Hồ Chí Minh City, Vietnam',
  avatar: '/avatar.jpg',
  socials: [
    { label: 'YouTube', href: 'https://www.youtube.com/@dustinbuildsdev' },
    { label: 'GitHub', href: 'https://github.com/DustinDoan315' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/dustin315/' },
    { label: 'X', href: 'https://twitter.com/dustin_doan_315' },
  ],
} as const;

/** Dustin Builds, the YouTube channel. */
export const youtube = {
  name: 'Dustin Builds',
  href: 'https://www.youtube.com/@dustinbuildsdev',
} as const;

export const nav = [
  { href: '/blog', label: 'Blog' },
  { href: '/apps', label: 'Apps' },
  { href: '/open-source', label: 'Open Source' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;
