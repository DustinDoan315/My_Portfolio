export interface Role {
  period: string; // '2022 – now'
  role: string;
  org: string;
  url?: string;
  summary?: string;
}

// TODO(content): add real roles, most recent first. Leave empty to hide
// the section. Example shape:
// { period: '2022 – now', role: 'Mobile Engineer', org: 'Company', summary: '…' }
export const timeline: Role[] = [];

/** Short intro. Wrap words in **double asterisks** to highlight them. */
export const intro =
  "I'm an **iOS & React Native developer** in Hồ Chí Minh City. I've built mobile apps for **5 years**, and these days I ship **my own**: on the App Store, in the open, and on video as **Dustin Builds**.";

export const keywords = [
  'SwiftUI',
  'React Native',
  'On-device AI',
  'Building in public',
  'Privacy first',
];

export const highlights = [
  {
    key: 'apps',
    title: 'Shipping my own apps',
    body: 'A handful live on the App Store, one on Google Play and a few more on the workbench. Most began as a note that said “someone should really build this.”',
  },
  {
    key: 'solo',
    title: 'A one-person team',
    body: 'Product, design, code, QA, release and support inbox. When App Review sends a build back, I read it calmly and fix it fast.',
  },
  {
    key: 'ai',
    title: 'AI that does the boring part',
    body: 'Not a chatbot glued on. On-device suggestions in Sidestep, text recognition in Glimpsed, photo captions in Inkly, with your data kept on your phone.',
  },
] as const;

export const principles = [
  {
    title: 'Ship, then sharpen',
    body: 'A small app in people’s hands teaches more than a big one in a branch. I release early and iterate on real feedback.',
  },
  {
    title: 'Native feel first',
    body: 'Swift and SwiftUI, or React Native when it fits the product better. Either way the result should feel at home on the platform: gestures, haptics, typography, accessibility.',
  },
  {
    title: 'Private by default',
    body: 'Keep user data on the device unless there’s a clear reason not to, and say plainly when there is.',
  },
];

// TODO(content): verify every item is something you actually use.
export const toolbox: { group: string; items: string[] }[] = [
  {
    group: 'Mobile',
    items: [
      'Swift',
      'SwiftUI',
      'React Native',
      'Expo (EAS, Router, Modules)',
      'TypeScript',
    ],
  },
  {
    group: 'State & data',
    items: ['Redux Toolkit', 'TanStack Query', 'Supabase', 'SQLite'],
  },
  {
    group: 'AI',
    items: [
      'Apple Foundation Models',
      'Vision / OCR',
      'OpenAI & Anthropic APIs',
      'Structured outputs',
    ],
  },
  {
    group: 'Shipping',
    items: [
      'EAS Build & Update',
      'TestFlight',
      'App Store Connect',
      'Google Play Console',
      'Sentry',
    ],
  },
];
