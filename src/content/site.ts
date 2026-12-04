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

export type BrandId = 'henri' | 'american' | 'fred' | 'taxact' | 'consumer' | 'indemand';

export interface Brand {
  id: BrandId;
  /** Full name, used in prose and alt text. */
  name: string;
  /** Short name, used under app icons. */
  label: string;
  /** Logo shown inside the app icon tile. */
  logo?: string;
  /** Tile background behind the logo. */
  tile: string;
}

export const brands: Record<BrandId, Brand> = {
  henri: { id: 'henri', name: 'Henri', label: 'Henri', logo: '/images/companies/png/henri.png', tile: '#ffffff' },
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
    // ConsumerDirect, Inc., the fintech behind SmartCredit. TODO: a logo at least 256px square.
    name: 'ConsumerDirect',
    label: 'Consumer',
    logo: '/images/companies/png/consumer_direct.png',
    tile: '#ffffff',
  },
  // An industrial construction company. Its icon is the one Collin's estimating app for them carries.
  indemand: {
    id: 'indemand',
    name: 'InDemand',
    label: 'InDemand',
    logo: '/images/companies/png/indemand.png',
    tile: '#2f78bd',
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
  caption: 'Some of the products I’ve worked on.',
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

/**
 * One piece of work, written for someone deciding whether to hire: what it is in one plain line, and Collin's role
 * in a few words ('Sole developer', 'Front-end developer'). No dates, backstory or team head counts, no adjectives, and
 * no number he can't stand behind. Items without a summary are listed briefly under the others.
 */
export interface WorkItem {
  brand: BrandId;
  /** The product's name, when it differs from the brand's. */
  product?: string;
  /** Where it runs, in the visitor's words: 'iPhone', 'Android', 'Web', 'Windows'. */
  surfaces: string[];
  /** What it is, in one plain line. */
  summary?: string;
  /** Collin's role, as a short noun phrase. */
  role?: string;
  /** One real result, such as users, downloads or bids priced. Never an estimate. */
  result?: string;
  /** What it's built with, for technical readers. */
  stack?: string[];
  /** A public link to the product, if there is one. */
  url?: string;
  /** What the link says, naming where it goes: 'fred.stlouisfed.org' or 'App Store'. */
  linkLabel?: string;
}

const workItems: WorkItem[] = [
  {
    brand: 'indemand',
    surfaces: ['Mac', 'Windows'],
    summary:
      'Desktop software an industrial construction company runs on. Precision prices their bids, and Momentum tracks each job’s progress against the estimate.',
    role: 'Sole developer, from first meeting to release',
    result: 'Used to price more than 700 bids.',
    stack: ['Tauri', 'React', 'TypeScript', 'Convex'],
  },
  {
    brand: 'american',
    surfaces: ['Web'],
    summary:
      'American’s in-house app for inflight inventory: snacks, drinks and meals counted before and after each flight, with receipt lookup.',
    role: 'Front-end developer',
    stack: ['Next.js', 'Spring Boot'],
  },
  {
    brand: 'consumer',
    surfaces: ['Server'],
    summary:
      'The fintech platform behind SmartCredit and ConsumerDirect’s other credit and money apps, also offered to partners through APIs.',
    role: 'Back-end developer',
    stack: ['Java', 'Spring Boot'],
  },
  {
    brand: 'fred',
    product: 'FRED',
    surfaces: ['iPhone', 'Android'],
    summary:
      'The St. Louis Fed’s app for FRED economic data: search data series, build graphs and sync favorites with the website.',
    role: 'Mobile developer, including the app’s rewrite',
    stack: ['React Native', 'Expo'],
    url: 'https://fred.stlouisfed.org/fred-mobile/',
    linkLabel: 'fred.stlouisfed.org',
  },
  {
    brand: 'henri',
    surfaces: ['iPhone', 'Android'],
    summary:
      'The resident app for apartment communities on Henri: pay rent, request maintenance, book amenities and chat with neighbors.',
    role: 'Mobile developer',
    // The App Store's figure for the app as a whole. Update it now and then.
    result: 'Rated 4.8 on the App Store from 1,700 ratings.',
    stack: ['React Native', 'Ruby on Rails'],
    url: 'https://apps.apple.com/us/app/henri-home/id1164537239',
    linkLabel: 'App Store',
  },
  {
    brand: 'taxact',
    surfaces: ['iPhone', 'Android'],
    summary: 'TaxAct’s app for filing taxes from your phone.',
    role: 'Mobile developer, including the filing chatbot',
    stack: ['Flutter', 'Firebase'],
  },
];

/** Read by screen readers after every link that opens in a new tab. */
export const newTab = '(opens in a new tab)';

/** The work, in the order the Work section lists it. */
export const work = {
  title: 'Selected work',
  intro: 'Software companies run on every day, and apps their customers use.',
  items: workItems,
  /** The facts under each piece of work. */
  facts: { role: 'Role', platforms: 'Platforms', stack: 'Built with' },
  /** Over the work listed briefly, with no summary yet. */
  more: 'Also',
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

/**
 * The privacy notice for Jarvis Replies (app/privacy/page.tsx), the small tool on Collin's Mac that turns emails still
 * waiting on a reply into Todoist reminders. Google's sign-in screen links here.
 */
export const privacyPage = {
  /** The browser tab's title. */
  title: `Privacy · Jarvis Replies · ${profile.name}`,
  heading: 'Jarvis Replies',
  paragraphs: [
    'Jarvis Replies is a personal tool that runs on Collin’s own Mac, for his own email. It isn’t offered to anyone else.',
    'With permission, it reads the labels on Gmail messages and who sent each one and when. It never reads what an email says, and it can’t send, change or delete mail.',
    'What it reads stays on that Mac, except a “Reply to …” reminder with the sender’s name, which goes to Collin’s own Todoist.',
    'Nothing is sold, shared or used for ads. Access can be removed at any time from the Google Account’s Security page, under third-party connections.',
  ],
  home: 'Back to the start',
};
