export type AppStatus = 'live' | 'in-review' | 'in-development';
export type Platform = 'iOS' | 'Android' | 'macOS';

export interface App {
  slug: string;
  name: string;
  subtitle: string;
  /** One sentence, framed as the user benefit. */
  pitch: string;
  /** Longer description for the app page. */
  description: string;
  platforms: Platform[];
  status: AppStatus;
  version?: string;
  /** Numeric App Store ID, e.g. '6478123456'. Drives the badge link. */
  appStoreId?: string;
  /** Google Play package name, e.g. 'com.example.app'. */
  googlePlayId?: string;
  /** Unmasked PNG (512px) in /public/apps/<slug>/. Falls back to a tinted placeholder. */
  icon?: string;
  /** The app's colours, sampled from the real icon. The first is its flat brand colour. */
  tint: [string, string];
  /** Light icons need dark glyph text on the placeholder. */
  tintIsLight?: boolean;
  /**
   * The artwork already carries its own shape and padding (macOS icons),
   * so it is shown as-is instead of clipped to the iOS mask.
   */
  iconHasShape?: boolean;
  /** Screenshots in /public/apps/<slug>/ (webp). */
  screenshots: string[];
  /** iPhone exports are portrait (default); Mac exports are landscape. */
  screenshotOrientation?: 'portrait' | 'landscape';
  stack: string[];
  sourceUrl?: string;
  demo?: { href: string; label: string };
  /** Published privacy policy (the URL given to App Store Connect / Play Console). */
  privacyUrl?: string;
  /** Official support page, if the app has its own. */
  supportUrl?: string;
  privacy: {
    /** Flip to true once the policy text has been reviewed by you. */
    reviewed: boolean;
    summary: string;
    dataCollected: string[];
    thirdParties: string[];
  };
  faq: { q: string; a: string }[];
}

const DRAFT_PRIVACY: App['privacy'] = {
  reviewed: false,
  // TODO(content): describe what the app actually stores and sends.
  summary:
    'This app is designed to keep your data on your device. This policy is a draft and will be finalised before release.',
  dataCollected: [],
  thirdParties: [],
};

const shots = (slug: string, count: number) =>
  Array.from({ length: count }, (_, i) => `/apps/${slug}/${i + 1}.webp`);

export const apps: App[] = [
  {
    slug: 'glimpsed',
    name: 'Glimpsed',
    subtitle: 'Find Screenshots',
    pitch: 'Find any screenshot by the words inside it.',
    description:
      'Glimpsed turns your screenshots into a searchable library. Type the words you remember to find a receipt, booking confirmation, tracking number or address, then copy links, phone numbers and dates straight out of it. Organize with collections, tags and notes, clear out duplicates and old verification codes, and keep everything private: text recognition runs on your iPhone.',
    platforms: ['iOS'],
    status: 'live',
    version: '1.5.0',
    appStoreId: '6827145762',
    icon: '/apps/glimpsed/icon.png',
    tint: ['#4f46e5', '#7c3aed'],
    screenshots: shots('glimpsed', 4),
    stack: [
      'React Native',
      'Expo Router',
      'SQLite',
      'Swift (Vision OCR module)',
      'RevenueCat',
    ],
    privacyUrl: 'https://dustindoan315.github.io/recallshot-site/privacy/',
    supportUrl: 'https://dustindoan315.github.io/recallshot-site/',
    privacy: DRAFT_PRIVACY,
    faq: [],
  },
  {
    slug: 'inkly',
    name: 'Inkly',
    subtitle: 'AI Photo Quotes & Diary',
    pitch: 'Turn a photo into a quote worth keeping.',
    description:
      'Snap a photo and Inkly writes a short, personal caption about the moment in your own voice. Edit it or let Inkly rewrite it, pick a color that matches the mood, and save it to a private photo journal with a memories grid, calendar, search and "this day in memories". Home screen widgets and sharing with friends keep the habit going.',
    platforms: ['iOS', 'Android'],
    status: 'live',
    version: '1.4.0',
    appStoreId: '6760991001',
    googlePlayId: 'com.dustindoan.inkly',
    icon: '/apps/inkly/icon.png',
    tint: ['#7c3aed', '#c2410c'],
    screenshots: shots('inkly', 3),
    stack: ['React Native', 'Expo'],
    privacyUrl: 'https://inkly-web-taupe.vercel.app/privacy',
    supportUrl: 'https://inkly-web-taupe.vercel.app/support',
    privacy: DRAFT_PRIVACY,
    faq: [],
  },
  {
    slug: 'sidestep',
    name: 'Sidestep',
    subtitle: 'ADHD Task Starter',
    pitch: 'Get past the hardest part of a task: starting it.',
    description:
      'Stuck on a task you keep putting off? Tell Sidestep what you are working on and it suggests one small, concrete next move, with a timer to keep you going. Moves are written by Apple’s on-device model, so there is no account, nothing is uploaded and it works offline. Start a session from the Action Button or Control Center, and follow your current move on the Lock Screen and in the Dynamic Island.',
    platforms: ['iOS'],
    status: 'live',
    version: '1.0.1',
    appStoreId: '6837321592',
    icon: '/apps/sidestep/icon.png',
    tint: ['#f5f3ef', '#e9e5df'],
    tintIsLight: true,
    screenshots: shots('sidestep', 4),
    stack: [
      'Swift',
      'SwiftUI',
      'Foundation Models',
      'App Intents',
      'Live Activities',
      'WidgetKit',
    ],
    privacyUrl: 'https://dustindoan315.github.io/sidestep-site/privacy.html',
    supportUrl: 'https://dustindoan315.github.io/sidestep-site/',
    privacy: DRAFT_PRIVACY,
    faq: [],
  },
  {
    slug: 'fitthru',
    name: 'FitThru',
    subtitle: 'Furniture Calculator',
    pitch: 'Check if furniture fits through the door before you buy it.',
    description:
      'FitThru checks whether a sofa, bed, fridge or wardrobe can get through your doors, hallway turns and staircases before you buy, move or book a delivery. Measure your route once with guided illustrations or LiDAR on supported iPhone Pro models, paste dimensions from a product listing, and see exactly which part of the way in is tight.',
    platforms: ['iOS'],
    status: 'live',
    version: '2.0.0',
    appStoreId: '6831870898',
    icon: '/apps/fitthru/icon.png',
    tint: ['#10b981', '#047857'],
    screenshots: shots('fitthru', 7),
    stack: ['Swift 6', 'SwiftUI', 'RoomPlan (LiDAR)', 'StoreKit'],
    privacyUrl: 'https://fitthru.com/privacy',
    supportUrl: 'https://fitthru.com/support',
    privacy: DRAFT_PRIVACY,
    faq: [],
  },
  {
    slug: 'trade-coin-skills',
    name: 'Trade Coin Skills',
    subtitle: 'Practice crypto trading',
    pitch: 'Learn to trade crypto with virtual money and live prices.',
    description:
      'A trading simulator with virtual funds, real-time market data, portfolio P&L and leaderboards, so you can build skills without risking real money.',
    platforms: ['iOS'],
    status: 'live',
    version: '1.0.2',
    appStoreId: '6751398689',
    icon: '/apps/trade-coin-skills/icon.png',
    tint: ['#ffffff', '#f3f4f6'],
    tintIsLight: true,
    screenshots: shots('trade-coin-skills', 5),
    stack: ['React Native', 'Expo Router', 'Redux Toolkit', 'Supabase'],
    // TODO(content): confirm this repo is Trade Coin Skills' source.
    sourceUrl: 'https://github.com/DustinDoan315/trading-simulation-app',
    privacyUrl:
      'https://github.com/DustinDoan315/trading-simulation-app/blob/main/privacy.html',
    privacy: DRAFT_PRIVACY,
    faq: [],
  },
  {
    slug: 'copyshape',
    name: 'Copyshape',
    subtitle: 'Copy Screen Text',
    pitch: 'Turn a screenshot into spreadsheet cells, a list or indented code.',
    description:
      'Draw a box over a paused video, a slide, a scanned PDF or any app, and Copyshape copies the text with its structure intact: tables paste as real cells, lists keep their bullets and code keeps its indentation. It lives in the menu bar, works from one shortcut, and recognizes text entirely on your Mac with Apple’s Vision framework.',
    platforms: ['macOS'],
    status: 'live',
    appStoreId: '6835788887',
    version: '1.0.1',
    demo: {
      href: 'https://dustindoan315.github.io/copyshape-support/screenshot-to-table/',
      label: 'Try the free converter',
    },
    icon: '/apps/copyshape/icon.png',
    iconHasShape: true,
    tint: ['#3b82f6', '#2563eb'],
    screenshots: shots('copyshape', 6),
    screenshotOrientation: 'landscape',
    stack: ['Swift', 'SwiftUI', 'AppKit', 'Vision', 'StoreKit'],
    privacyUrl: 'https://dustindoan315.github.io/copyshape-support/privacy',
    supportUrl: 'https://dustindoan315.github.io/copyshape-support/support',
    privacy: DRAFT_PRIVACY,
    faq: [],
  },
  {
    slug: 'freespan',
    name: 'Freespan',
    subtitle: '3D Space Planner',
    pitch: 'See how much room a new monitor would leave on your desk.',
    description:
      'Start with a sample desk or enter your measurements. Place your gear in 3D, pin the items that need to stay put and compare layouts before moving anything. Auto arrange looks for clear space while respecting shelves and areas you want to keep free.',
    platforms: ['iOS'],
    status: 'in-development',
    tint: ['#16665f', '#083a39'],
    screenshots: [],
    stack: ['Swift', 'SwiftUI', 'RealityKit', 'Vision'],
    privacy: DRAFT_PRIVACY,
    faq: [
      {
        q: 'Do I need to scan my desk?',
        a: 'No. Try the sample workspace or enter your desk dimensions by hand.',
      },
    ],
  },
  {
    slug: 'move-recap',
    name: 'Move Recap',
    subtitle: 'Fitness recap, goals & PRs',
    pitch: 'Your year in motion, as cards you’ll want to share.',
    description:
      'MoveRecap reads Apple Health, so every workout counts, whether you track with Apple Watch, Strava, Garmin, Nike Run Club or just your iPhone. See your hours, distance, every route on one map, biggest month and best streak, plus personal records, race cards and group recaps. Everything is worked out on your iPhone, with no account and nothing uploaded.',
    platforms: ['iOS'],
    status: 'in-development',
    icon: '/apps/move-recap/icon.png',
    tint: ['#1e1b4b', '#3f6212'],
    screenshots: shots('move-recap', 6),
    stack: [
      'Swift',
      'SwiftUI',
      'HealthKit',
      'MapKit',
      'WidgetKit',
      'Cloudflare Workers',
    ],
    privacyUrl: 'https://moverecap-api.doankhanhdong3105.workers.dev/privacy',
    supportUrl: 'https://moverecap-api.doankhanhdong3105.workers.dev/support',
    privacy: DRAFT_PRIVACY,
    faq: [],
  },
  {
    slug: 'notara',
    name: 'Notara',
    subtitle: 'Take Note Anything',
    pitch: 'Save anything. Get it back when it matters.',
    description:
      'Send any thought, place, to-do, person or link to Notara with one tap. It works out what it is and brings it back at the right moment: near a place you saved, when something is due, or in a two-minute Sunday reset. Notes you never touch fade away instead of piling up, and everything stays on your iPhone.',
    platforms: ['iOS'],
    status: 'in-development',
    icon: '/apps/notara/icon.png',
    tint: ['#d4f04e', '#a3c11f'],
    tintIsLight: true,
    screenshots: [],
    stack: ['Swift', 'SwiftUI', 'Foundation Models'],
    privacy: DRAFT_PRIVACY,
    faq: [],
  },
];

export const STATUS_LABEL: Record<AppStatus, string> = {
  live: 'Live',
  'in-review': 'In review',
  'in-development': 'In development',
};

export const getApp = (slug: string) => apps.find((a) => a.slug === slug);
export const appsByStatus = (status: AppStatus) =>
  apps.filter((a) => a.status === status);

export const appStoreUrl = (app: App) =>
  app.appStoreId ? `https://apps.apple.com/app/id${app.appStoreId}` : undefined;

export const googlePlayUrl = (app: App) =>
  app.googlePlayId
    ? `https://play.google.com/store/apps/details?id=${app.googlePlayId}`
    : undefined;
