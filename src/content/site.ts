/**
 * Every word on the site lives here, so copy edits never mean hunting through
 * components. Anything marked TODO needs a real value before launch.
 */

export const profile = {
  name: 'Collin Willis',
  firstName: 'Collin',
  title: 'Full-stack engineer',
  initials: 'CW',
  // TODO: drop a square headshot in /public/images and point to it, e.g. '/images/collin.jpg'.
  // Until then the lock screen shows your initials, like a Mac account without a photo.
  avatar: '',
  // TODO: add the address you want people to reach you at.
  email: '',
  // TODO: add full URLs, e.g. https://www.linkedin.com/in/your-handle
  linkedin: '',
  github: '',
};

export type BrandId = 'henri' | 'american' | 'fred' | 'taxact' | 'consumer' | 'bilfinger';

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
};

/** Lock screen notifications: ordinary moments from products in the work. */
export const notifications = [
  {
    brand: 'henri' as const,
    title: 'Rent received',
    body: 'Your December payment went through.',
    time: 'now',
  },
  {
    brand: 'american' as const,
    title: 'Now boarding',
    body: 'AA 2847 to Los Angeles is boarding.',
    time: '4m ago',
  },
  {
    brand: 'taxact' as const,
    title: 'Return accepted',
    body: 'The IRS accepted your federal return.',
    time: '1h ago',
  },
];

export const stage = {
  title: ['Software for phones,', 'browsers and desktops.'],
  caption: 'Some of the products I’ve helped build.',
  surfaces: [
    {
      id: 'phone',
      label: 'Phones',
      body: 'React Native and Flutter apps that feel at home on iOS and Android, down to the gestures and haptics.',
    },
    {
      id: 'browser',
      label: 'Browsers',
      body: 'Web apps in React, Next.js and TypeScript that hold up from a phone screen to a 32‑inch monitor.',
    },
    {
      id: 'desktop',
      label: 'Desktops',
      body: 'Keyboard-first desktop software for people who keep it open all day.',
    },
  ],
};

export const tools = {
  title: 'Tools I use',
  groups: [
    { label: 'Mobile', items: ['React Native', 'Flutter', 'Dart'] },
    {
      label: 'Web',
      items: ['TypeScript', 'React', 'Next.js', 'Angular', 'Svelte', 'Redux', 'Tailwind CSS', 'HTML and CSS'],
    },
    { label: 'Desktop and server', items: ['C#', '.NET', 'Java', 'Spring Boot', 'Node.js', 'Express', 'Python'] },
    { label: 'Data', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Supabase', 'Firebase'] },
    { label: 'Workflow', items: ['Git', 'Docker', 'Figma', 'Adobe Creative Cloud', 'npm', 'Yarn', 'Bun'] },
  ],
};

export const contact = {
  title: 'Working on something?',
  message: 'Hi, I’m Collin. Tell me what you’re building and I’ll get back to you.',
  subject: 'Hello from your site',
};
