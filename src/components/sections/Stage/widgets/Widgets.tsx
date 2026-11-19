import type { CSSProperties, ReactNode } from 'react';
import AppIcon from '@/src/components/ui/AppIcon';
import type { BrandId } from '@/src/content/site';
import styles from './Widgets.module.css';

/**
 * Home screen widgets, one per product. They are illustrations of each
 * product's world rendered in real interface type, not screenshots.
 */

export type WidgetSize = 'small' | 'medium';

export const WIDGET_SIZES: Record<WidgetSize, { w: number; h: number }> = {
  small: { w: 172, h: 172 },
  medium: { w: 360, h: 172 },
};

interface ShellProps {
  size: WidgetSize;
  tone?: 'light' | 'navy' | 'indigo';
  brand: BrandId;
  name: string;
  aside?: ReactNode;
  children: ReactNode;
}

function Shell({ size, tone = 'light', brand, name, aside, children }: ShellProps) {
  return (
    <div className={styles.widget} data-size={size} data-variant={tone}>
      <div className={styles.header}>
        <AppIcon id={brand} size={22} />
        <span className={styles.app}>{name}</span>
        {aside ? <span className={styles.aside}>{aside}</span> : null}
      </div>
      {children}
    </div>
  );
}

export function HenriWidget() {
  return (
    <Shell size="medium" brand="henri" name="Henri" aside="now">
      <p className={styles.greeting}>Welcome home, Maya</p>
      <div className={styles.chips}>
        <span className={styles.chip} data-primary>
          <KeyIcon /> Unlock
        </span>
        <span className={styles.chip}>
          <CardIcon /> Pay rent
        </span>
        <span className={styles.chip}>
          <GuestIcon /> Guests
        </span>
      </div>
      <p className={styles.footnote}>
        <CheckIcon /> December rent is paid
      </p>
    </Shell>
  );
}

export function AmericanWidget() {
  return (
    <Shell size="medium" tone="navy" brand="american" name="American" aside={<span className={styles.onTime}>On time</span>}>
      <div className={styles.route}>
        <span className={styles.code}>DFW</span>
        <span className={styles.path} aria-hidden>
          <span className={styles.dash} />
          <PlaneIcon />
          <span className={styles.dash} />
        </span>
        <span className={styles.code}>LAX</span>
      </div>
      <div className={styles.times}>
        <span>9:41 AM</span>
        <span>11:02 AM</span>
      </div>
      <div className={styles.meta}>
        <span>
          Gate <b>C17</b>
        </span>
        <span>
          Seat <b>12A</b>
        </span>
        <span>
          Boards <b>9:10</b>
        </span>
      </div>
    </Shell>
  );
}

export function FredWidget() {
  return (
    <Shell size="small" brand="fred" name="FRED">
      <p className={styles.series}>S&amp;P 500</p>
      <p className={styles.value}>4,783.45</p>
      <span className={styles.delta}>+2.4%</span>
      <svg className={styles.spark} viewBox="0 0 140 44" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="fred-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#1f9d63" stopOpacity="0.28" />
            <stop offset="1" stopColor="#1f9d63" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 34 L14 30 L28 33 L42 24 L56 27 L70 18 L84 21 L98 12 L112 15 L126 6 L140 8 L140 44 L0 44Z" fill="url(#fred-fill)" />
        <path
          d="M0 34 L14 30 L28 33 L42 24 L56 27 L70 18 L84 21 L98 12 L112 15 L126 6 L140 8"
          fill="none"
          stroke="#1f9d63"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    </Shell>
  );
}

export function TaxActWidget() {
  return (
    <Shell size="small" tone="indigo" brand="taxact" name="TaxAct">
      <p className={styles.series}>Federal refund</p>
      <p className={styles.value}>$3,247</p>
      <div className={styles.steps} aria-hidden>
        <span data-done />
        <span data-done />
        <span data-done />
        <span />
      </div>
      <p className={styles.footnote}>Accepted by the IRS</p>
    </Shell>
  );
}

export function ConsumerWidget() {
  return (
    <Shell size="medium" brand="consumer" name="Consumer Direct" aside={<span className={styles.approved}>Pre-approved</span>}>
      <p className={styles.loan}>$425,000</p>
      <p className={styles.series}>Home loan, 30-year fixed</p>
      <div className={styles.terms}>
        <span>
          <b>6.25%</b>rate
        </span>
        <span>
          <b>$2,616</b>monthly
        </span>
        <span>
          <b>Dec 15</b>closing
        </span>
      </div>
    </Shell>
  );
}

export function BilfingerWidget() {
  const pct = 87;
  return (
    <Shell size="small" brand="bilfinger" name="Bilfinger">
      <div className={styles.ringRow}>
        <svg className={styles.ring} viewBox="0 0 44 44" aria-hidden>
          <circle cx="22" cy="22" r="18" stroke="#e7eaf3" strokeWidth="6" fill="none" />
          <circle
            cx="22"
            cy="22"
            r="18"
            stroke="#1b8fd6"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${(pct / 100) * 113.1} 113.1`}
            transform="rotate(-90 22 22)"
          />
        </svg>
        <span className={styles.ringValue}>{pct}%</span>
      </div>
      <p className={styles.series}>Refinery turnaround</p>
      <p className={styles.footnote}>12 days left</p>
    </Shell>
  );
}

export const COLLAGE: { id: BrandId; size: WidgetSize; Component: () => ReactNode }[] = [
  { id: 'american', size: 'medium', Component: AmericanWidget },
  { id: 'fred', size: 'small', Component: FredWidget },
  { id: 'henri', size: 'medium', Component: HenriWidget },
  { id: 'bilfinger', size: 'small', Component: BilfingerWidget },
  { id: 'consumer', size: 'medium', Component: ConsumerWidget },
  { id: 'taxact', size: 'small', Component: TaxActWidget },
];

export function widgetBoxStyle(size: WidgetSize): CSSProperties {
  const { w, h } = WIDGET_SIZES[size];
  return { '--w': w, '--h': h } as CSSProperties;
}

/* Small glyphs, drawn to sit on a 12px text line */
function KeyIcon() {
  return (
    <svg viewBox="0 0 16 16" className={styles.glyph} aria-hidden>
      <circle cx="5.5" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8.5 8h6M12.5 8v2.5M14.5 8v2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg viewBox="0 0 16 16" className={styles.glyph} aria-hidden>
      <rect x="1.5" y="3.5" width="13" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M1.5 6.5h13" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function GuestIcon() {
  return (
    <svg viewBox="0 0 16 16" className={styles.glyph} aria-hidden>
      <circle cx="8" cy="5.5" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 14c.6-2.6 2.6-4 5-4s4.4 1.4 5 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" className={styles.glyph} aria-hidden>
      <circle cx="8" cy="8" r="7" fill="#1fb57a" />
      <path d="m5 8.2 2 2 4-4.2" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlaneIcon() {
  return (
    <svg viewBox="0 0 24 24" className={styles.plane} aria-hidden>
      <path
        fill="currentColor"
        d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"
        transform="rotate(90 12 12)"
      />
    </svg>
  );
}
