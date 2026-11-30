import type { CSSProperties } from 'react';
import { brands, type BrandId } from '@/src/content/site';
import styles from './AppIcon.module.css';

export type IconId = BrandId | 'today';

interface AppIconProps {
  id: IconId;
  /** Rendered size in px. */
  size?: number;
  className?: string;
  /** Name for assistive tech. Defaults to decorative. */
  label?: string;
}

/** These ship full app icons, so they fill the tile instead of sitting inside it. */
const FULL_BLEED: Partial<Record<IconId, boolean>> = { fred: true, indemand: true, henri: true };
const LOGO_SCALE: Partial<Record<IconId, number>> = { taxact: 0.9, american: 0.66, consumer: 0.68 };

export default function AppIcon({ id, size = 40, className, label }: AppIconProps) {
  const brand = id === 'today' ? null : brands[id];
  // Today, the demo app, is a white tile with an azure check: the same check its tasks get when done.
  const tile = brand?.tile ?? '#ffffff';
  const style = {
    '--s': `${size}px`,
    '--tile': tile,
    '--logo-scale': LOGO_SCALE[id] ?? 0.7,
  } as CSSProperties;

  return (
    <span
      className={[styles.icon, className].filter(Boolean).join(' ')}
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {brand?.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={brand.logo}
          alt=""
          className={FULL_BLEED[id] ? styles.fill : styles.logo}
          draggable={false}
          decoding="async"
        />
      ) : (
        <Glyph />
      )}
    </span>
  );
}

function Glyph() {
  // Today: the demo app the stage walks across phone, browser and desktop.
  return (
    <svg viewBox="0 0 24 24" className={styles.today} aria-hidden>
      <circle cx="12" cy="12" r="10" fill="#2f7bf6" />
      <path
        d="m7.6 12.3 3 3 5.9-6.2"
        fill="none"
        stroke="#fff"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
