export const site = {
  name: 'Dustin Doan',
  /** Legal name, as on the App Store seller line. Used for copyright. */
  legalName: 'Doan Khanh Dong',
  handle: 'DustinDoan315',
  role: 'iOS & React Native developer',
  headline: 'I build and ship iOS apps, and show how.',
  /** Sentence used in meta descriptions and the Person JSON-LD. */
  description:
    'Dustin Doan is an indie iOS & React Native developer in Hồ Chí Minh City, shipping original apps and writing about how they are built.',
  intro:
    'Indie developer in Hồ Chí Minh City. Apps on the App Store, a release-check CLI for app developers, and notes and videos from building every one of them.',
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
