'use client';

import type { CSSProperties } from 'react';
import AppIcon from '@/src/components/ui/AppIcon';
import { stage } from '@/src/content/site';
import { formatClock, useNow } from '@/src/lib/hooks';
import { HenriWidget } from '../widgets/Widgets';
import { HOME_GRID, HOME_ICONS, HOME_WIDGET, PHONE_ISLAND, TODAY } from './geometry';
import TodayApp from './TodayApp';
import styles from './Device.module.css';

/**
 * One frame that is a phone, then a browser window, then a desktop window.
 * The stage timeline sizes it and fades each kind of chrome in and out; the
 * app inside reflows on its own. The home screen is laid out from the same
 * grid the collage lands on (geometry.ts).
 */

const deviceVars = {
  '--grid-top': `${HOME_GRID.top}px`,
  '--grid-left': `${HOME_GRID.left}px`,
  '--grid-column': `${HOME_GRID.column}px`,
  '--grid-icon': `${HOME_GRID.icon}px`,
  '--grid-label': `${HOME_GRID.label}px`,
  '--grid-label-gap': `${HOME_GRID.labelGap}px`,
  '--grid-row-gap': `${HOME_GRID.rowGap}px`,
  '--widget-x': `${HOME_WIDGET.x}px`,
  '--widget-y': `${HOME_WIDGET.y}px`,
  '--widget-scale': HOME_WIDGET.scale,
  '--today-origin': `${TODAY.x}px ${TODAY.y}px`,
  '--island-top': `${PHONE_ISLAND.top}px`,
  '--island-w': `${PHONE_ISLAND.w}px`,
  '--island-h': `${PHONE_ISLAND.h}px`,
} as CSSProperties;

export default function Device() {
  return (
    <div className={styles.device} data-device data-surface="phone" style={deviceVars} aria-hidden>
      <div className={styles.bezel} data-bezel>
        <span className={styles.button} data-side="left" />
        <span className={styles.button} data-side="right" />
      </div>
      <div className={styles.window} data-window>
        <div className={styles.toolbar} data-toolbar>
          <span className={styles.lights} data-lights>
            <i />
            <i />
            <i />
          </span>
          <span className={styles.arrows} data-url>
            <svg viewBox="0 0 16 16" width="14" height="14">
              <path
                d="m10 3.5-4.5 4.5 4.5 4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <svg viewBox="0 0 16 16" width="14" height="14" data-dim>
              <path
                d="m6 3.5 4.5 4.5L6 12.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className={styles.url} data-url>
            <svg viewBox="0 0 16 16" width="11" height="11">
              <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path d="M8 7.2v4M8 4.9v.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            {stage.address}
          </span>
          {/* Share and New Tab, where Safari keeps them */}
          <span className={styles.actions} data-url>
            <svg viewBox="0 0 16 16" width="14" height="14">
              <path
                d="M8 2.2v7.4M5.4 4.8 8 2.2l2.6 2.6M5.8 6.6h-.6A1.7 1.7 0 0 0 3.5 8.3v4A1.7 1.7 0 0 0 5.2 14h5.6a1.7 1.7 0 0 0 1.7-1.7v-4a1.7 1.7 0 0 0-1.7-1.7h-.6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <svg viewBox="0 0 16 16" width="14" height="14">
              <path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
        </div>

        <div className={styles.content}>
          <HomeScreen />
          <div className={styles.appLayer} data-app>
            <div className={styles.appInner} data-app-inner>
              <TodayApp />
            </div>
          </div>
          {/* A touch, the way iOS screen recordings show one */}
          <span className={styles.touch} data-touch />
        </div>

        <PhoneStatus />
        <span className={styles.island} data-phone-chrome />
      </div>
    </div>
  );
}

function PhoneStatus() {
  const now = useNow();
  return (
    <div className={styles.status} data-phone-chrome data-status>
      <span className={styles.statusTime}>{now ? formatClock(now) : ''}</span>
      <span className={styles.statusIcons}>
        <svg viewBox="0 0 18 12" width="18" height="12">
          <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
          <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
          <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 16 12" width="16" height="12">
          <path
            d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.5 6.9a6.4 6.4 0 0 1 9 0l-1.4 1.4a4.4 4.4 0 0 0-6.2 0zM1.3 4.6a9.6 9.6 0 0 1 13.4 0l-1.4 1.4a7.6 7.6 0 0 0-10.6 0z"
            fill="currentColor"
          />
        </svg>
        <svg viewBox="0 0 27 12" width="27" height="12">
          <rect x="0.5" y="0.5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="2" y="2" width="18" height="8" rx="2" fill="currentColor" />
          <path d="M25 4v4a2 2 0 0 0 0-4z" fill="currentColor" fillOpacity="0.45" />
        </svg>
      </span>
    </div>
  );
}

function HomeScreen() {
  return (
    <div className={styles.home} data-home>
      <div className={styles.homeWidget}>
        <div className={styles.homeWidgetScale}>
          <HenriWidget />
        </div>
      </div>
      <ul className={styles.grid}>
        {HOME_ICONS.map(icon => (
          <li key={icon.id} className={styles.gridItem} data-today-icon={icon.id === 'today' ? '' : undefined}>
            <span className={styles.iconPress} data-today-press={icon.id === 'today' ? '' : undefined}>
              <AppIcon id={icon.id} size={HOME_GRID.icon} />
            </span>
            <span className={styles.gridLabel}>{icon.label}</span>
          </li>
        ))}
      </ul>
      <span className={styles.search}>
        <svg viewBox="0 0 16 16" width="12" height="12">
          <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="m10.5 10.5 3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        Search
      </span>
      <div className={styles.dock}>
        <DockIcon
          color="#34c759"
          path="M6.6 3.5c.4-.4 1-.4 1.4 0l1.9 2.3c.3.4.3 1-.1 1.4L8.6 8.4a10 10 0 0 0 4.9 4.9l1.2-1.2c.4-.4 1-.4 1.4-.1l2.3 1.9c.4.4.4 1 0 1.4l-1.3 1.4c-.8.8-2 1-3 .6A16 16 0 0 1 5.4 8.3c-.4-1-.2-2.2.6-3z"
        />
        <DockIcon
          color="#30c95a"
          path="M3.5 6.5A2.5 2.5 0 0 1 6 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 16 16h-5.5L7 19v-3H6a2.5 2.5 0 0 1-2.5-2.5z"
        />
        <DockIcon
          color="#2f7bf6"
          path="M3 6.2A2.2 2.2 0 0 1 5.2 4h11.6A2.2 2.2 0 0 1 19 6.2v9.6a2.2 2.2 0 0 1-2.2 2.2H5.2A2.2 2.2 0 0 1 3 15.8zm1.8.3 6.2 4.6 6.2-4.6"
        />
        <DockIcon
          color="#8e93a8"
          path="M7.5 6 9 4h4l1.5 2H17a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM11 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4"
        />
      </div>
    </div>
  );
}

function DockIcon({ color, path }: { color: string; path: string }) {
  return (
    <span className={styles.dockIcon} style={{ background: color }}>
      <svg viewBox="0 0 22 22" width="30" height="30">
        <path d={path} fill="none" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
