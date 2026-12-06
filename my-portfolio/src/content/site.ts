export const site = {
  name: 'Dustin Doan',
  /** Legal name, as on the App Store seller line. Used for copyright. */
  legalName: 'Doan Khanh Dong',
  handle: 'DustinDoan315',
  role: 'Mobile developer & AI enthusiast',
  headline: 'I build mobile apps, made smarter with AI.',
  intro:
    'Independent developer in Hồ Chí Minh City, shipping apps for iPhone, Android and Mac. I love putting AI to work inside everyday apps, from on-device models to text recognition and generative features, while keeping them fast, native and private.',
  // Production domain (Vercel). Swap for a custom domain if you buy one.
  url: 'https://dustindoan.vercel.app',
  email: 'doankhanhdong3105@gmail.com',
  // TODO(content): confirm public support address (alias recommended).
  supportEmail: 'doankhanhdong3105@gmail.com',
  location: 'Hồ Chí Minh City, Vietnam',
  avatar: '/avatar.jpg',
  socials: [
    { label: 'GitHub', href: 'https://github.com/DustinDoan315' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/dustin315/' },
    { label: 'X', href: 'https://twitter.com/dustin_doan_315' },
  ],
} as const;

export const nav = [
  { href: '/apps', label: 'Apps' },
  { href: '/open-source', label: 'Open Source' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;
