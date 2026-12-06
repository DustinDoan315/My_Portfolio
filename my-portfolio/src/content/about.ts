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

// TODO(content): replace with your own voice.
export const story = [
  "I'm a mobile developer and AI enthusiast in Hồ Chí Minh City, and I've spent the last 5 years turning coffee into apps for iOS and Android. These days I build my own: a handful are live on the App Store, one has made it to Google Play, and a few more are on the workbench. Almost every one started as a note on my phone that said “someone should really build this.”",
  'Working solo means I am the whole team: product manager, designer, engineer, QA, release manager and support inbox. There is nobody else to blame when App Review sends a build back, so I have learned to read those emails calmly and fix things fast. The part I love most is the loop: ship, hear from real people, fix what actually matters, ship again.',
  'AI is what gets me most excited right now. Not a chatbot glued onto everything, but AI that quietly does the boring part for you: Apple’s on-device model suggesting your next small step in Sidestep, Vision reading the text in your screenshots in Glimpsed, and a model writing the caption for your photo in Inkly. Wherever I can, your data stays on your phone, where it belongs.',
];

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
