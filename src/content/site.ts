/**
 * Every word on the site lives here, so copy edits never mean hunting through
 * components. Anything marked TODO needs a real value before launch.
 */

export const profile = {
  name: 'Collin Willis',
  firstName: 'Collin',
  roleLine: 'Senior mobile engineer at Henri',
  // TODO: add the address you want people to reach you at.
  email: '',
  // TODO: add full URLs, e.g. https://www.linkedin.com/in/your-handle
  linkedin: '',
  github: '',
};

export type BrandId = 'henri' | 'american' | 'fred' | 'taxact' | 'consumer' | 'bilfinger' | 'fivepack';

export interface Brand {
  id: BrandId;
  /** Full name, used in prose and alt text. */
  name: string;
  /** Short name, used under app icons. */
  label: string;
  /** Logo shown inside the app icon tile. Omit to render a glyph instead. */
  logo?: string;
  /** Tile background behind the logo. */
  tile: string;
}

export const brands: Record<BrandId, Brand> = {
  henri: { id: 'henri', name: 'Henri', label: 'Henri', tile: '#1fb5a4' },
  american: {
    id: 'american',
    name: 'American Airlines',
    label: 'American',
    logo: '/images/companies/png/american_airlines.png',
    tile: '#ffffff',
  },
  fred: {
    id: 'fred',
    name: 'Federal Reserve Bank of St. Louis',
    label: 'FRED',
    logo: '/images/companies/png/FRED.png',
    tile: '#e9eaee',
  },
  taxact: { id: 'taxact', name: 'TaxAct', label: 'TaxAct', logo: '/images/companies/png/taxact.svg', tile: '#25215e' },
  consumer: {
    id: 'consumer',
    name: 'Consumer Direct',
    label: 'Consumer',
    logo: '/images/companies/png/consumer_direct.png',
    tile: '#ffffff',
  },
  bilfinger: {
    id: 'bilfinger',
    name: 'Bilfinger Westcon',
    label: 'Bilfinger',
    logo: '/images/companies/png/bilfinger.png',
    tile: '#ffffff',
  },
  fivepack: { id: 'fivepack', name: 'Five Pack Creative', label: 'Five Pack', tile: '#0d1030' },
};

/** Lock screen notifications. They show the kind of moments these products own. */
export const notifications = [
  {
    brand: 'henri' as const,
    title: 'Rent received',
    body: "You're all set for December. Thanks, Maya.",
    time: 'now',
  },
  {
    brand: 'american' as const,
    title: 'Your flight is boarding',
    body: 'AA 2847 to Los Angeles is now boarding at gate C17.',
    time: '4m ago',
  },
  {
    brand: 'taxact' as const,
    title: 'Return accepted',
    body: 'The IRS accepted your federal return. Your refund is on the way.',
    time: '1h ago',
  },
];

export const stage = {
  title: 'Software for millions',
  caption: 'A few of the products I’ve helped build.',
  processIntro: 'How a feature gets from a sketch to your home screen.',
  steps: [
    {
      title: 'Design',
      body: 'I work alongside design from the first sketch: spacing, states, motion, and the empty and error screens nobody remembers to draw.',
    },
    {
      title: 'Build',
      body: 'Then I build it in React Native or Flutter, typed end to end and tested on real devices, including the five-year-old Android.',
    },
    {
      title: 'Ship',
      body: 'Then I ship it: CI, store review, staged rollouts, and a close eye on crash reports for the week after launch.',
    },
  ],
};

export const about = {
  facts: [
    { label: 'Now', value: 'Senior mobile engineer, Henri' },
    { label: 'Before', value: 'Five Pack Creative' },
    { label: 'Builds with', value: 'React Native, Flutter, TypeScript, Dart' },
  ],
};

export const toolbox = {
  title: 'Tools I reach for',
  body: 'Frameworks, languages and platforms I know inside and out. Go ahead, throw them around.',
};

export const contact = {
  title: 'Have an app in mind?',
  body: 'Whether it’s an early idea or an app that needs a steady hand, I’d like to hear about it.',
  greeting: 'Hey, I’m Collin.',
  prompt: 'Tell me what you’re building and I’ll get back to you.',
  subject: 'Hello from your portfolio',
};
