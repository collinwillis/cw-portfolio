import type { CSSProperties } from 'react';
import { brands, type BrandId } from '@/src/content/site';
import styles from './AppIcon.module.css';

export type IconId = BrandId | 'yours';

interface AppIconProps {
  id: IconId;
  /** Rendered size in px. */
  size?: number;
  className?: string;
  /** Name for assistive tech. Defaults to decorative. */
  label?: string;
}

/** FRED ships a full app icon, so it fills the tile instead of sitting inside it. */
const FULL_BLEED: Partial<Record<IconId, boolean>> = { fred: true };
const LOGO_SCALE: Partial<Record<IconId, number>> = { taxact: 0.9, american: 0.66, consumer: 0.68, bilfinger: 0.7 };

export default function AppIcon({ id, size = 40, className, label }: AppIconProps) {
  const brand = id === 'yours' ? null : brands[id];
  const tile = brand?.tile ?? 'var(--ultramarine)';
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
        <Glyph id={id} />
      )}
    </span>
  );
}

function Glyph({ id }: { id: IconId }) {
  if (id === 'henri') {
    return (
      <svg viewBox="0 0 24 24" className={styles.glyph} fill="none" aria-hidden>
        <path
          d="M4.5 10.8 12 4.6l7.5 6.2v8.1a1.1 1.1 0 0 1-1.1 1.1h-3.9v-5.2h-5v5.2H5.6a1.1 1.1 0 0 1-1.1-1.1z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'fivepack') {
    return (
      <svg viewBox="0 0 24 24" className={styles.glyph} aria-hidden>
        <text x="12" y="17.5" textAnchor="middle" fontSize="16" fontWeight="800" fill="currentColor" fontFamily="var(--font-ui)">
          5
        </text>
      </svg>
    );
  }
  // "Yours": the next app on the home screen.
  return (
    <svg viewBox="0 0 24 24" className={styles.glyph} fill="none" aria-hidden>
      <path d="M12 5.5v13M5.5 12h13" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
