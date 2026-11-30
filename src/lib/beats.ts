'use client';

import { ScrollTrigger } from './gsap';

/**
 * The page's beat sheet. Scroll is measured in units of one small-viewport
 * height (100svh), so the same story plays at the same pace on every screen.
 * The lock screen, the stage, the nav and the jump helper all read their
 * timing from here; change a beat here and everything follows.
 *
 * Spatial moves are scrubbed to the scroll. Gestures (the tap, the swipe, the
 * command palette) play at human speed once the scroll reaches their beat.
 * Every scene comes to rest before the next one moves.
 */

/** The stage timeline's length. The stage track adds one more unit for the sheet that follows. */
export const STAGE_UNITS = 6.8;

export const BEAT = {
  /** The lock screen's own timeline runs from 0 to 1. */
  unlockEnd: 1,
  /** The light has all but covered the screen: the lock layer dissolves into the paper behind it, and the last of the light goes with it. */
  paper: 0.6,
  /** The lock layer is gone. */
  cut: 0.7,

  /** The title rises under the last of the light. */
  title: [0.62, 1.0],
  /** Pieces of the work fly in, one after another. */
  flyIn: 0.7,
  flyStagger: 0.05,
  flyDuration: 0.8,
  caption: [1.55, 1.75],
  /** Hold: the collage at rest. 'Scroll to unlock' lands in the middle of it. */
  collage: [1.75, 2.45],
  unlocked: 2.2,

  /** The page shrinks into a phone screen; each piece closes into its icon. */
  collapse: [2.45, 2.96],
  converge: 2.45,
  convergeStagger: 0.01,
  convergeDuration: 0.48,
  skyWake: [2.7, 2.98],
  deviceIn: [2.98, 3.06],
  piecesOut: [3.06, 3.12],
  dock: [3.06, 3.16],
  todayIn: [3.16, 3.26],
  lede: [3.22, 3.3],
  /** Hold: the home screen. */
  home: [3.3, 3.42],

  /** Timed: a tap on Today, and the app opens out of its icon. */
  tap: 3.42,
  phones: 3.62,
  /** Timed: a swipe completes a task. */
  swipe: 3.9,
  /** Hold: the phone app. */
  phone: [3.95, 4.3],

  /** The phone widens into a browser, resting on each breakpoint. */
  widen: [4.3, 5.2],
  browsers: 4.4,
  /** Hold: the browser. */
  browser: [5.2, 5.45],

  /** The browser becomes a desktop window under a menu bar. */
  desktop: [5.45, 5.8],
  desktops: 5.55,
  /** Timed: the command palette. However steadily the scroll goes on, it has finished by 6.67 (timeline.ts). */
  palette: 5.95,
  /** Hold: the palette's result, from then until the stage ends. */
  end: STAGE_UNITS,

  /** Hold: the Work index at rest, its last row on screen, before Contact slides over it (units after it pins). */
  workHold: 0.3,
} as const;

let unit = 0;
let probe: HTMLDivElement | null = null;

/**
 * One unit of scroll in px: the small viewport height (the visible area with
 * the mobile toolbar shown). Cached, and re-measured on ScrollTrigger refresh.
 */
export function unitPx(): number {
  if (unit) return unit;
  if (typeof document === 'undefined') return 0;
  if (!probe) {
    probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText =
      'position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
  }
  unit = probe.offsetHeight || window.innerHeight;
  return unit;
}

if (typeof window !== 'undefined') {
  ScrollTrigger.addEventListener('refreshInit', () => {
    unit = 0;
  });
}

/** Scroll position, in px, of a beat. */
export const at = (units: number) => units * unitPx();
