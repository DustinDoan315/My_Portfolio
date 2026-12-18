export interface OssProject {
  name: string;
  description: string;
  stars: number;
  href: string;
  npm?: string;
  language: string;
  kind: 'library' | 'app';
}

/** Bigger, product-like projects shown as featured cards. */
export interface FeaturedProject {
  name: string;
  tagline: string;
  description: string;
  /** Licence label shown on the card, kept honest. */
  badge: string;
  language: string;
  stars: number;
  href: string;
  homepage?: string;
  /** One-line install command, shown with a copy button. */
  install?: string;
  icon: { light: string; dark?: string; masked?: boolean };
  highlights: string[];
}

// Star counts last synced from GitHub on 2026-12-06; refresh before release.
export const featuredProjects: FeaturedProject[] = [
  {
    name: 'Copyshape Community',
    tagline: 'Copy text you can’t select, from anywhere on your Mac.',
    description:
      'Press a shortcut, draw a box over a video, image, PDF, slide or app, and the text inside lands on your clipboard. QR codes and barcodes work too. This open-source build is available now; the App Store version is in review.',
    badge: 'MIT · Open source',
    language: 'Swift',
    stars: 1,
    href: 'https://github.com/DustinDoan315/copyshape',
    homepage: 'https://github.com/DustinDoan315/copyshape/releases/latest',
    icon: { light: '/apps/copyshape/icon.png' },
    highlights: [
      'On-device OCR with Vision',
      'ScreenCaptureKit',
      'No account, no network',
    ],
  },
  {
    name: 'Keelmark',
    tagline: 'Know what changed before App Review does.',
    description:
      'A release check for App Store and Google Play apps. It compares the build you are about to submit with your last approved one and flags changed permission strings, prices and privacy promises.',
    badge: 'Free CLI · Pre-alpha',
    language: 'CLI + MCP server',
    stars: 1,
    href: 'https://github.com/DustinDoan315/keelmark-cli',
    homepage: 'https://keelmark.dev',
    install: 'brew install dustindoan315/keelmark/keelmark',
    icon: {
      light: '/oss/keelmark-mark.svg',
      dark: '/oss/keelmark-mark-dark.svg',
      masked: true,
    },
    highlights: [
      'Expo, React Native, Flutter, Swift, Kotlin',
      'Runs locally, no upload',
      'Homebrew tap',
    ],
  },
];

export const ossProjects: OssProject[] = [
  {
    name: 'trading-simulation-app',
    description:
      'Crypto trading simulator with virtual funds, live prices and leaderboards. Expo Router + Supabase.',
    stars: 23,
    href: 'https://github.com/DustinDoan315/trading-simulation-app',
    language: 'TypeScript',
    kind: 'app',
  },
  {
    name: 'RN-ReduxToolkit',
    description:
      'React Native boilerplate with Redux Toolkit, i18n, strict TypeScript and Jest wired up.',
    stars: 18,
    href: 'https://github.com/DustinDoan315/RN-ReduxToolkit',
    language: 'TypeScript',
    kind: 'app',
  },
  {
    name: 'RN-BubbleNotify-NativeModule',
    description:
      'Native module for Messenger-style floating chat heads on Android, bridged to React Native.',
    stars: 15,
    href: 'https://github.com/DustinDoan315/RN-BubbleNotify-NativeModule',
    language: 'Java',
    kind: 'library',
  },
  {
    name: 'react-native-dnd-like-ios',
    description:
      'iOS home-screen style drag-and-drop grid: long-press, wiggle, reorder. No animation deps.',
    stars: 8,
    href: 'https://github.com/DustinDoan315/rn_dnd_like_ios',
    npm: 'https://www.npmjs.com/package/react-native-dnd-like-ios',
    language: 'TypeScript',
    kind: 'library',
  },
];

export const totalStars =
  ossProjects.reduce((n, p) => n + p.stars, 0) +
  featuredProjects.reduce((n, p) => n + p.stars, 0);

export const repoCount = ossProjects.length + featuredProjects.length;

/** GitHub-style language colours. */
export const languageColor: Record<string, string> = {
  TypeScript: '#3178c6',
  Swift: '#f05138',
  Java: '#b07219',
  Kotlin: '#a97bff',
  Ruby: '#701516',
};
