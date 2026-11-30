'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import AppIcon from '@/src/components/ui/AppIcon';
import { brands, type BrandId } from '@/src/content/site';
import { formatClock, useNow } from '@/src/lib/hooks';
import styles from './Widgets.module.css';

/**
 * Pieces of the work, each in the frame it lives in: home screen widgets for
 * the mobile products, browser tabs for the web ones, a window for desktop.
 * They illustrate each product's world in real interface type.
 */

export type PieceKind = 'small' | 'medium' | 'web' | 'window';

export const PIECE_SIZES: Record<PieceKind, { w: number; h: number }> = {
  small: { w: 170, h: 170 },
  medium: { w: 360, h: 170 },
  web: { w: 380, h: 236 },
  window: { w: 380, h: 236 },
};

/* ---------- Frames ---------- */

function Widget({
  kind,
  variant = 'light',
  brand,
  aside,
  children,
}: {
  kind: 'small' | 'medium';
  variant?: 'light' | 'navy' | 'deep';
  brand: BrandId;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.widget} data-kind={kind} data-variant={variant}>
      <div className={styles.header}>
        <AppIcon id={brand} size={20} />
        {/* The app's short name, as its icon is labeled on the home screen */}
        <span className={styles.app}>{brands[brand].label}</span>
        {aside ? <span className={styles.aside}>{aside}</span> : null}
      </div>
      {children}
    </div>
  );
}

function BrowserCard({ address, secure = true, children }: { address: string; secure?: boolean; children: ReactNode }) {
  return (
    <div className={styles.browser}>
      <div className={styles.chrome}>
        <span className={styles.lights} aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className={styles.address}>
          {secure ? (
            <svg viewBox="0 0 12 14" width="8" height="10" aria-hidden>
              <rect x="1" y="6" width="10" height="7.5" rx="2" fill="currentColor" />
              <path d="M3.5 6V4.4a2.5 2.5 0 0 1 5 0V6" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          ) : null}
          {address}
        </span>
      </div>
      <div className={styles.page}>{children}</div>
    </div>
  );
}

function WindowCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.window}>
      <div className={styles.titlebar}>
        <span className={styles.lights} aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className={styles.windowTitle}>{title}</span>
      </div>
      {children}
    </div>
  );
}

/* ---------- Pieces ---------- */

export function HenriWidget() {
  return (
    <Widget kind="medium" brand="henri">
      <p className={styles.greeting}>Welcome home</p>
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
        <CheckIcon /> Rent is paid
      </p>
    </Widget>
  );
}

/**
 * The flight's day on the visitor's clock, in minutes after midnight: the first departure of the morning and the last
 * of the night. It boards half an hour before it leaves and lands in Los Angeles 1:21 later, on the local clock.
 */
const FLIGHT = { first: 6 * 60, last: 22 * 60 + 30, boards: 30, lands: 81 };

/**
 * It leaves on the first five-minute mark at least 50 minutes from now, so the lock screen's gate change ('now') is
 * for a flight that boards in about 20 minutes. Late at night it's the first flight of the morning.
 */
function departure(now: Date) {
  const next = Math.ceil((now.getHours() * 60 + now.getMinutes() + 50) / 5) * 5;
  return next > FLIGHT.last ? 24 * 60 + FLIGHT.first : Math.max(next, FLIGHT.first);
}

/**
 * The flight follows the visitor's clock, like every other time on the page. It's set by the first minute the page
 * sees and then holds, as a real flight does. Until the clock is known (the server's render and hydration), it shows
 * the morning flight.
 */
function useFlight() {
  const now = useNow();
  const [departs, setDeparts] = useState<number | null>(null);
  // State adjusted while rendering (React's pattern for state that follows a value), so no frame shows the placeholder.
  if (now && departs === null) setDeparts(departure(now));
  if (!now || departs === null) return { departs: '9:41 AM', lands: '11:02 AM', boards: '9:10' };
  // Counted on the wall clock from midnight, so a daylight-saving change never shifts a time.
  const at = (minutes: number) => {
    const date = new Date(now);
    date.setHours(0, minutes, 0, 0);
    return date;
  };
  return {
    departs: formatClock(at(departs), true),
    lands: formatClock(at(departs + FLIGHT.lands), true),
    boards: formatClock(at(departs - FLIGHT.boards)),
  };
}

export function AmericanWidget() {
  const flight = useFlight();
  return (
    <Widget kind="medium" variant="navy" brand="american" aside={<span className={styles.onTime}>On time</span>}>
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
        <span>{flight.departs}</span>
        <span>{flight.lands}</span>
      </div>
      <div className={styles.meta}>
        <span>
          Gate <b>C17</b>
        </span>
        <span>
          Seat <b>12A</b>
        </span>
        <span>
          Boards <b>{flight.boards}</b>
        </span>
      </div>
    </Widget>
  );
}

export function TaxActWidget() {
  return (
    <Widget kind="small" variant="deep" brand="taxact">
      <p className={styles.label}>Federal refund</p>
      <p className={styles.value}>$3,247</p>
      <div className={styles.steps} aria-hidden>
        <span data-done />
        <span data-done />
        <span data-done />
        <span />
      </div>
      <p className={styles.footnote}>Accepted by the IRS</p>
    </Widget>
  );
}

export function FredCard() {
  return (
    <BrowserCard address="fred.stlouisfed.org">
      <div className={styles.seriesRow}>
        <div>
          <p className={styles.label}>S&amp;P 500</p>
          <p className={styles.value}>4,783.45</p>
        </div>
        <span className={styles.delta}>+2.4%</span>
      </div>
      <svg className={styles.chart} viewBox="0 0 340 92" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="fred-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#2f7bf6" stopOpacity="0.22" />
            <stop offset="1" stopColor="#2f7bf6" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[23, 46, 69].map(y => (
          <line key={y} x1="0" x2="340" y1={y} y2={y} stroke="#11132e" strokeOpacity="0.07" />
        ))}
        <path
          d="M0 70 L24 66 L48 70 L72 58 L96 61 L120 50 L144 54 L168 42 L192 46 L216 35 L240 39 L264 27 L288 31 L312 18 L340 14 L340 92 L0 92Z"
          fill="url(#fred-area)"
        />
        <path
          d="M0 70 L24 66 L48 70 L72 58 L96 61 L120 50 L144 54 L168 42 L192 46 L216 35 L240 39 L264 27 L288 31 L312 18 L340 14"
          fill="none"
          stroke="#2f7bf6"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      </svg>
      <div className={styles.axis} aria-hidden>
        <span>Jan</span>
        <span>Apr</span>
        <span>Jul</span>
        <span>Oct</span>
      </div>
    </BrowserCard>
  );
}

/** ConsumerDirect's platform, as a member sees it: a credit score with all three bureaus behind it. */
export function ConsumerCard() {
  return (
    // A page title takes no padlock
    <BrowserCard address="Credit overview" secure={false}>
      <div className={styles.seriesRow}>
        <div>
          <p className={styles.label}>Your credit score</p>
          <p className={styles.value}>742</p>
        </div>
        <span className={styles.approved}>+14 this month</span>
      </div>
      <p className={styles.stepLabel}>Very good</p>
      <div className={styles.progress} aria-hidden>
        <span style={{ width: '80%' }} />
      </div>
      <div className={styles.terms}>
        <span>
          <b>742</b>TransUnion
        </span>
        <span>
          <b>738</b>Equifax
        </span>
        <span>
          <b>745</b>Experian
        </span>
      </div>
    </BrowserCard>
  );
}

/** The Work section's picture of FRED: the phone app Collin rewrote, as a home screen widget for a saved series. */
export function FredWidget() {
  const line =
    'M0 50 L14 47 L28 50 L42 41 L56 43 L70 35 L84 38 L98 29 L112 32 L126 24 L140 27 L154 18 L168 21 L182 12 L196 9';
  return (
    <Widget kind="medium" brand="fred" aside="Updated today">
      <div className={styles.fredRow}>
        <div>
          <p className={styles.label}>S&amp;P 500</p>
          <p className={styles.value}>4,783.45</p>
          <span className={styles.delta}>+2.4%</span>
        </div>
        <svg className={styles.spark} viewBox="0 0 196 60" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="fred-spark" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#2f7bf6" stopOpacity="0.2" />
              <stop offset="1" stopColor="#2f7bf6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line} L196 60 L0 60Z`} fill="url(#fred-spark)" />
          <path d={line} fill="none" stroke="#2f7bf6" strokeWidth="1.75" strokeLinejoin="round" />
        </svg>
      </div>
    </Widget>
  );
}

/** The Work section's picture of American: the inflight inventory app, counted before and after a flight. */
export function AmericanInventory() {
  const rows = [
    { item: 'Snack mix', before: 48, after: 12 },
    { item: 'Sparkling water', before: 36, after: 9 },
    { item: 'Chicken entrée', before: 24, after: 3 },
    { item: 'Gluten-free meal', before: 4, after: 1, diet: true },
  ];
  return (
    <BrowserCard address="Inflight inventory" secure={false}>
      <div className={styles.seriesRow}>
        <div>
          <p className={styles.label}>AA 2847 · DFW to LAX</p>
          <p className={styles.sheetTitle}>Galley count</p>
        </div>
        <span className={styles.approved}>Counted</span>
      </div>
      <ul className={styles.counts}>
        <li>
          <span>Item</span>
          <span>Before</span>
          <span>After</span>
        </li>
        {rows.map(row => (
          <li key={row.item}>
            <span>
              {row.item}
              {row.diet ? <span className={styles.diet}>Dietary</span> : null}
            </span>
            <span>{row.before}</span>
            <span>{row.after}</span>
          </li>
        ))}
      </ul>
    </BrowserCard>
  );
}

/** InDemand's Momentum: a job's progress by work breakdown, in man-hours earned against the estimate. */
export function MomentumWindow() {
  const rows = [
    { code: '10000', name: 'Mobilize', status: 'Complete', tone: 'done' },
    { code: '30000', name: 'Concrete', status: '75%', tone: 'active' },
    { code: '40000', name: 'Piping', status: '60%', tone: 'active' },
    { code: '50000', name: 'Structural steel', status: 'Behind', tone: 'behind' },
  ];
  return (
    <WindowCard title="Momentum">
      <div className={styles.toolbar}>
        <AppIcon id="indemand" size={16} />
        <span className={styles.toolbarTitle}>Unit 4 turnaround</span>
        <span className={styles.toolbarMeta}>1,240 of 2,860 MH earned</span>
      </div>
      <ul className={styles.table}>
        {rows.map(row => (
          <li key={row.code}>
            <span className={styles.mono}>{row.code}</span>
            <span className={styles.task}>{row.name}</span>
            <span className={styles.status} data-tone={row.tone}>
              {row.status}
            </span>
          </li>
        ))}
      </ul>
    </WindowCard>
  );
}

export const COLLAGE: { id: BrandId; kind: PieceKind; Component: () => ReactNode }[] = [
  { id: 'american', kind: 'medium', Component: AmericanWidget },
  { id: 'fred', kind: 'web', Component: FredCard },
  { id: 'henri', kind: 'medium', Component: HenriWidget },
  { id: 'indemand', kind: 'window', Component: MomentumWindow },
  { id: 'consumer', kind: 'web', Component: ConsumerCard },
  { id: 'taxact', kind: 'small', Component: TaxActWidget },
];

/** Where the Work section shows a product as Collin built it rather than as the collage's piece shows it. */
export const WORK_PICTURES: Partial<Record<BrandId, { kind: PieceKind; Component: () => ReactNode }>> = {
  american: { kind: 'web', Component: AmericanInventory },
  fred: { kind: 'medium', Component: FredWidget },
};

export function pieceBoxStyle(kind: PieceKind): CSSProperties {
  const { w, h } = PIECE_SIZES[kind];
  return { '--w': w, '--h': h } as CSSProperties;
}

/* Small glyphs, drawn to sit on a 12px text line */
function KeyIcon() {
  return (
    <svg viewBox="0 0 16 16" className={styles.glyph} aria-hidden>
      <circle cx="5.5" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M8.5 8h6M12.5 8v2.5M14.5 8v2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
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
      <path
        d="M3 14c.6-2.6 2.6-4 5-4s4.4 1.4 5 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" className={styles.glyph} aria-hidden>
      <circle cx="8" cy="8" r="7" fill="#1fb57a" />
      <path
        d="m5 8.2 2 2 4-4.2"
        fill="none"
        stroke="#fff"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
