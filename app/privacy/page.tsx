import type { Metadata, Viewport } from 'next';
import { privacyPage } from '@/src/content/site';
import { THEME } from '@/src/lib/theme';
import styles from './privacy.module.css';

// Not part of the story: no canonical copy of the home page, and kept out of search results.
export const metadata: Metadata = {
  title: privacyPage.title,
  alternates: { canonical: null },
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: THEME.paper };

/** The privacy notice Google's sign-in screen links to for Jarvis Replies: a few plain lines on paper. */
export default function Privacy() {
  return (
    <main className={styles.page}>
      <h1 className={styles.heading}>{privacyPage.heading}</h1>
      {privacyPage.paragraphs.map((text) => (
        <p key={text} className={styles.text}>
          {text}
        </p>
      ))}
      {/* A full load, not next/link: the story sets itself up as the page loads */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className={styles.home} href="/">
        {privacyPage.home}
      </a>
    </main>
  );
}
