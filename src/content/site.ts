/**
 * Every word on the site lives here, so copy edits never mean hunting through
 * components. Anything marked TODO needs a real value before launch; empty
 * values render nothing rather than a placeholder.
 */

export const profile = {
  name: 'Collin Willis',
  firstName: 'Collin',
  initials: 'CW',
  /** A square photo in /public. Empty shows the initials instead, like a Mac account without a photo. */
  avatar: '/images/collin.jpg',
  /** Where Contact's messages go. */
  email: 'collin@collinwillis.dev',
  linkedin: 'https://www.linkedin.com/in/collin-willis',
  github: 'https://github.com/collinwillis',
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
    // TODO: the product's real name and a logo at least 256px square.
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

/** The lock screen: what a Mac shows before you sign in. */
export const lock = {
  unlock: 'Scroll to unlock',
  /** Shown instead on touch screens. */
  unlockTouch: 'Swipe up to unlock',
};

/**
 * Lock screen notifications: ordinary moments from products in the work.
 * Listed oldest first. The last one arrives a moment after the page opens,
 * the way a real notification does.
 */
export const notifications = [
  {
    brand: 'taxact' as const,
    title: 'Return accepted',
    body: 'Your $3,247 federal refund is being processed.',
    time: 'Yesterday',
  },
  {
    brand: 'henri' as const,
    title: 'Rent paid',
    body: 'You’re all set for next month.',
    time: '1h ago',
  },
  {
    brand: 'american' as const,
    title: 'Gate change',
    body: 'AA 2847 to LAX now departs from Gate C17.',
    time: 'now',
  },
];

export const stage = {
  /** The demo app's name: under its icon, and in the Mac's menu bar. */
  app: 'Today',
  /** What the demo browser's address bar shows. */
  address: 'localhost:3000',
  title: ['Software for phones,', 'browsers and desktops.'],
  caption: 'Some of the products I’ve helped build.',
  /** Introduces the app the stage walks across three surfaces. */
  demo: 'A small demo app, made for this page.',
  /** What the demo shows, for screen readers, which can't watch it. */
  demoAlt:
    'Today, a small to-do app. On the phone, a swipe checks off a task. In the browser, the layout rearranges as the window widens. On the Mac, Command-K opens a palette that checks off another.',
  /** The labels beside the device; the one it's on comes up. */
  surfaces: [
    { id: 'phone', label: 'Phones' },
    { id: 'browser', label: 'Browsers' },
    { id: 'desktop', label: 'Desktops' },
  ],
};

export interface WorkItem {
  brand: BrandId;
  /** The product's name, when it differs from the brand's. */
  product?: string;
  /** Where it runs, in the visitor's words: 'iPhone', 'Android', 'Web', 'Windows'. */
  surfaces: string[];
  /** TODO: one plain phrase about what you built, at most about 60 characters. */
  built?: string;
  /** A public link to the product, if there is one. */
  url?: string;
  /** What the link says, naming where it goes: 'fred.stlouisfed.org' or 'App Store'. */
  linkLabel?: string;
}

const workItems: WorkItem[] = [
  { brand: 'american', surfaces: ['Phone'] },
  {
    brand: 'fred',
    product: 'FRED',
    surfaces: ['Web'],
    url: 'https://fred.stlouisfed.org',
    linkLabel: 'fred.stlouisfed.org',
  },
  { brand: 'henri', surfaces: ['Phone'] },
  { brand: 'bilfinger', surfaces: ['Desktop'] },
  { brand: 'consumer', surfaces: ['Web'] },
  { brand: 'taxact', surfaces: ['Phone'] },
];

/** Read by screen readers after every link that opens in a new tab. */
export const newTab = '(opens in a new tab)';

/** The work, in the order the collage shows it. */
export const work = {
  title: 'Work',
  items: workItems,
  builtWith: {
    title: 'Built with',
    groups: [
      { label: 'Phones', items: ['React Native', 'Flutter', 'Dart'] },
      { label: 'Browsers', items: ['TypeScript', 'React', 'Next.js', 'Angular', 'Svelte', 'Tailwind CSS'] },
      { label: 'Desktops and servers', items: ['C#', '.NET', 'Java', 'Spring Boot', 'Node.js', 'Python'] },
      { label: 'Data and tools', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Supabase', 'Firebase', 'Docker', 'Figma'] },
    ],
  },
};

/** What the work calls a brand: the product's own name when it has one ('FRED'). */
export const productName = (id: BrandId) => work.items.find(item => item.brand === id)?.product ?? brands[id].name;

export const contact = {
  title: 'Working on something?',
  /** The thread opens with these, one bubble each. */
  messages: ['Hi, I’m Collin.', 'Tell me what you’re building. I’ll write back.'],
  placeholder: 'Message',
  /** The send button's accessible name. */
  send: 'Send',
  /** Over the thread, before the time, the way Messages dates a conversation. */
  today: 'Today',
  subject: 'Hello from your site',
  receipt: 'Opening your email app to send it…',
  fallback: 'Email app didn’t open?',
  copy: 'Copy address',
  copied: 'Copied',
  /** The last control on the page: back to where it started. */
  relock: 'Lock screen',
};

/** Words only screen readers hear. */
export const a11y = {
  /** Follows the visible name on the Island, so the button reads “Collin Willis, menu”. */
  menu: 'menu',
  sections: 'Sections',
  lockScreen: 'Lock screen',
  notifications: 'Notifications',
  /** One name in both states: aria-expanded says whether the stack is open. */
  showNotifications: 'Show all notifications',
  /** Read after a notification: “from American Airlines”. */
  from: (name: string) => `from ${name}`,
};

/** The Island menu. */
export const nav = [
  { id: 'work', label: 'Work' },
  { id: 'contact', label: 'Contact' },
];

export const meta = {
  /** The site's address, for canonical links, link previews and the sitemap (src/lib/url.ts). */
  url: 'https://www.collinwillis.dev',
  description: 'Software for phones, browsers and desktops.',
  /** Alt text for the link preview image. */
  imageAlt: '9:41 on Collin Willis’s lock screen, under a morning sky',
};

/** The page for an address with nothing at it (app/not-found.tsx). */
export const notFoundPage = {
  /** The browser tab's title. */
  title: `Page not found · ${profile.name}`,
  line: 'There’s no page at this address.',
  /** Links to the home page, where the story starts. */
  home: 'Back to the start',
};
