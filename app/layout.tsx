import type { Metadata, Viewport } from 'next';
import { Mona_Sans } from 'next/font/google';
import SmoothScroll from '@/src/components/SmoothScroll';
import Island from '@/src/components/Island/Island';
import { meta, profile } from '@/src/content/site';
import { ARRIVE_SCRIPT } from '@/src/lib/arrive';
import { THEME } from '@/src/lib/theme';
import { siteUrl } from '@/src/lib/url';
import './globals.css';

const mona = Mona_Sans({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-mona',
  display: 'swap',
});

const title = profile.name;
const description = meta.description;

// The preview images come from app/opengraph-image.tsx and app/twitter-image.tsx.
// Canonical and shared links resolve against the site's own address (src/lib/url.ts).
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title,
  description,
  alternates: { canonical: '/' },
  openGraph: { url: '/', siteName: profile.name, title, description, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

// The browser's bar opens on the lock screen's sky; SmoothScroll follows the page's top edge from there.
export const viewport: Viewport = {
  themeColor: THEME.sky,
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

// Structured data for search engines: whose site this is, and the profiles that are his.
const sameAs = [profile.linkedin, profile.github].filter(Boolean);
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  url: siteUrl.href,
  ...(sameAs.length ? { sameAs } : {}),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={mona.variable} suppressHydrationWarning>
      <head>
        {/* Before anything is painted: a link to a section paints the section's look from the first frame */}
        <script dangerouslySetInnerHTML={{ __html: ARRIVE_SCRIPT }} />
      </head>
      <body>
        <SmoothScroll>
          <Island />
          {children}
        </SmoothScroll>
        <script
          type="application/ld+json"
          // Escape '<' so the JSON can never close the script tag early.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  );
}
