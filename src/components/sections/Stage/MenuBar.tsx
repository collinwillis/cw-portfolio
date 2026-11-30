'use client';

import { stage } from '@/src/content/site';
import { formatClock, formatMenuDate, useNow } from '@/src/lib/hooks';
import styles from './MenuBar.module.css';

/**
 * The Mac's menu bar, which slides in as the browser becomes a desktop app.
 * Its clock is the visitor's own, the same minute the lock screen showed.
 * The stage drives its position; it never shows on phones.
 */
export default function MenuBar() {
  const now = useNow();
  return (
    <div className={styles.bar} data-menubar aria-hidden>
      <span className={styles.menus}>
        <b>{stage.app}</b>
        <span className={styles.more}>
          <span>File</span>
          <span>Edit</span>
          <span>View</span>
          <span>Window</span>
          <span>Help</span>
        </span>
      </span>
      <span className={styles.status}>
        <svg className={styles.more} viewBox="0 0 16 12" width="15" height="12">
          <path
            d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.5 6.9a6.4 6.4 0 0 1 9 0l-1.4 1.4a4.4 4.4 0 0 0-6.2 0zM1.3 4.6a9.6 9.6 0 0 1 13.4 0l-1.4 1.4a7.6 7.6 0 0 0-10.6 0z"
            fill="currentColor"
          />
        </svg>
        <svg className={styles.more} viewBox="0 0 27 12" width="24" height="11">
          <rect
            x="0.5"
            y="0.5"
            width="23"
            height="11"
            rx="3.5"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.45"
          />
          <rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor" />
          <path d="M25 4v4a2 2 0 0 0 0-4z" fill="currentColor" fillOpacity="0.45" />
        </svg>
        <span className={styles.clock}>{now ? `${formatMenuDate(now)} ${formatClock(now, true)}` : ''}</span>
      </span>
    </div>
  );
}
