import type { Metadata, Viewport } from 'next';
import { notFoundPage } from '@/src/content/site';
import { THEME } from '@/src/lib/theme';

// No canonical link: this isn't a copy of the home page, whose address the layout gives every page.
export const metadata: Metadata = { title: notFoundPage.title, alternates: { canonical: null } };

// The browser's own chrome is paper here from the first paint (the story's default is its sky; src/lib/theme.ts).
export const viewport: Viewport = { themeColor: THEME.paper };

/**
 * Any address with nothing at it: one plain line on paper, and the way back to the start. Its styles are in
 * app/globals.css (.not-found): a stylesheet of its own would be preloaded on every page.
 */
export default function NotFound() {
  return (
    <main className="not-found">
      <h1 className="display not-found-line">{notFoundPage.line}</h1>
      {/* A full load, not next/link: the story sets itself up as the page loads (the lock screen's first paint, the
          scroll and the browser's colors), which a client-side navigation would skip */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="not-found-home" href="/">
        {notFoundPage.home}
      </a>
    </main>
  );
}
