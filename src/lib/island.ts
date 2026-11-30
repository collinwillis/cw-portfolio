'use client';

/**
 * The Island is the page's one piece of chrome, and it becomes each device's
 * hardware: compact while the lock screen is up, docked into the phone's own
 * Dynamic Island where that island is big enough to press, and out of the way
 * while the Mac's menu bar is showing. The lock screen and the stage drive it
 * through these calls, which write straight to its element, so scrubbing never
 * re-renders React.
 */

export interface IslandRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * How the Island goes between the top of the page and the phone: it flies, or, where text lies between the two, it
 * hands off by a cross-fade (one place fades out, then the other fades in) and never crosses the text.
 */
export type DockMove = 'fly' | 'fade';

/** The Island's own size and place at the top of the page (Island.module.css). */
const HOME = { w: 176, h: 38, top: 12 };
/** The Island's own spring for size and position (Island.module.css), which a flight back into the phone keeps. */
const SPRING_MS = 600;
/**
 * A hand-off, in ms. Leaving the phone only the lens fades (the phone's own island stays under it), so that side is
 * quick; the pill leaving the top, and arriving there, take a little longer.
 */
const HANDOFF = { leaveDock: 90, leaveTop: 150, reachDock: 200, reachTop: 240 };

/**
 * Reasons the Island stays at the top of the page instead of docking: the menu
 * is open, a jump is cutting behind the veil, or it holds keyboard focus (out
 * at its full size, with its name, so the focus ring circles a labelled control).
 */
type Hold = 'menu' | 'jump' | 'focus';

/** What island.ts draws: the Island's box, its button's row and lens, and how much of the pill is showing. */
interface Look {
  /** Offset from its place at the top (the bar centers it horizontally and pins its top edge). */
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  /** The button's row: 38px at the top, the whole island in the phone. The lens is sized from it. */
  row: number;
  /** How far the lens has gone toward the camera, 0 to 1 (it sets off past 0.4: Island.module.css). */
  glide: number;
  /** How much the name and the menu glyph show. */
  label: number;
  /** How far the pill's hairline and shadow have gone: the phone's hardware has neither. */
  dock: number;
  alpha: number;
}

/** The labelled pill at the top of the page, as its styles draw it. */
const TOP: Look = {
  x: 0,
  y: 0,
  w: HOME.w,
  h: HOME.h,
  r: HOME.h / 2,
  row: HOME.h,
  glide: 0,
  label: 1,
  dock: 0,
  alpha: 1,
};

let amount = 0;
let rect: IslandRect | null = null;
/** How the scroll moves the Island, and how a hold (the menu, keyboard focus, a jump) takes it out and back. */
let moves: { scroll: DockMove; hold: DockMove } = { scroll: 'fly', hold: 'fly' };
const holds = new Set<Hold>();

const islandEl = () => document.querySelector<HTMLElement>('[data-island]');
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** A CSS cubic-bezier() timing function, so the moves drawn here keep the Island's own easing. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const along = (a: number, b: number, t: number) => ((1 + 3 * a - 3 * b) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 30; i++) {
      const v = along(x1, x2, t);
      if (Math.abs(v - x) < 1e-6) break;
      if (v < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return along(y1, y2, t);
  };
}

/** The page's easing tokens (globals.css), read once. */
let easings: { spring: (x: number) => number; out: (x: number) => number } | null = null;
function ease() {
  if (easings) return easings;
  const root = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: number[]) => {
    const v = root
      .getPropertyValue(name)
      .match(/-?[\d.]+/g)
      ?.map(Number);
    const [a, b, c, d] = v?.length === 4 ? v : fallback;
    return bezier(a, b, c, d);
  };
  easings = {
    spring: token('--ease-spring', [0.32, 1.4, 0.6, 1]),
    out: token('--ease-out', [0.22, 1, 0.36, 1]),
  };
  return easings;
}

/** The Island docked a share a of the way into rect: the name and glyph clear first, then the lens glides. */
function docked(a: number, r: IslandRect): Look {
  const h = lerp(HOME.h, r.h, a);
  return {
    // The bar centers the Island horizontally and pins its top edge, so match centers across and tops down.
    x: (r.x + r.w / 2 - document.documentElement.clientWidth / 2) * a,
    y: (r.y - HOME.top) * a,
    w: lerp(HOME.w, r.w, a),
    h,
    r: h / 2,
    row: h,
    glide: a,
    label: Math.max(0, 1 - a * 2.5),
    dock: a,
    alpha: 1,
  };
}

/** Where the scroll and the holds put the Island: a look to draw, or null for the top, which its styles own. */
function goal(): Look | null {
  if (holds.size > 0 || amount <= 0 || !rect) return null;
  if (moves.scroll === 'fly') return docked(amount, rect);
  // Scrubbed hand-off: the first half fades the pill out at the top, the second fades the Island in on the phone.
  return amount < 0.5 ? { ...TOP, alpha: 1 - amount * 2 } : { ...docked(1, rect), alpha: amount * 2 - 1 };
}

/** What is on screen now, read back from the styles (which may be part way through a transition). */
function measure(el: HTMLElement): Look {
  const cs = getComputedStyle(el);
  const at = new DOMMatrixReadOnly(cs.transform === 'none' ? undefined : cs.transform);
  const button = el.querySelector('button');
  const row = button ? getComputedStyle(button) : null;
  const name = el.querySelector('[data-name]');
  return {
    x: at.m41,
    y: at.m42,
    w: parseFloat(cs.width),
    h: parseFloat(cs.height),
    r: parseFloat(cs.borderTopLeftRadius),
    // --row-h, which the row and the lens are drawn from (Island.module.css), still easing if a lift is under way
    row: (row && parseFloat(row.getPropertyValue('--row-h'))) || HOME.h,
    glide: row ? parseFloat(row.getPropertyValue('--docked')) || 0 : 0,
    label: name ? parseFloat(getComputedStyle(name).opacity) : 1,
    dock: parseFloat(cs.getPropertyValue('--dock')) || 0,
    alpha: parseFloat(cs.opacity),
  };
}

/**
 * A flight back into the phone, t ms in, from what was on screen to the live target, so a scroll that moves the
 * phone (or takes it away) mid-flight bends the path rather than cutting it. The box keeps the Island's spring. The
 * name and glyph clear first; the lens holds its place, then sets off for the camera once they have; and the row,
 * with the lens sized from it, takes the phone's island's height only as the lens arrives, so however large the
 * Island still is (the open menu), the lens never balloons.
 */
function fly(from: Look, to: Look, t: number): Look {
  const { spring, out } = ease();
  const p = clamp01(t / SPRING_MS);
  const e = spring(p);
  const h = lerp(from.h, to.h, e);
  const glide = lerp(from.glide, to.glide, out(clamp01((t - 100) / 450)));
  const caught = to.glide > 0 ? clamp01((glide - to.glide) * 10 + 1) : out(p);
  return {
    x: lerp(from.x, to.x, e),
    y: lerp(from.y, to.y, e),
    w: lerp(from.w, to.w, e),
    h,
    r: Math.min(h / 2, lerp(from.r, to.r, out(p))),
    row: lerp(from.row, to.row, caught),
    glide,
    label: lerp(from.label, to.label, out(clamp01(t / 250))),
    dock: lerp(from.dock, to.dock, out(p)),
    alpha: lerp(from.alpha, to.alpha, out(p)),
  };
}

/** A move island.ts is drawing over time: a flight back into the phone, or a hand-off either way. */
type Move = { kind: 'fly' | 'fade'; t0: number; from: Look };
let move: Move | null = null;
let frame = 0;
/** Style strings last written, so an unchanged frame writes nothing. */
const written = new Map<string, string>();

const PROPS = ['transform', 'width', 'height', 'border-radius', 'opacity', '--dock', '--row', '--glide', '--label'];

function set(el: HTMLElement, prop: string, value: string | null) {
  if ((written.get(prop) ?? null) === value) return;
  if (value === null) {
    written.delete(prop);
    el.style.removeProperty(prop);
  } else {
    written.set(prop, value);
    el.style.setProperty(prop, value);
  }
}

let unlocking = 0;

/**
 * Hands the Island back to its styles. Everything is removed in one go, so a transition (the lift out of the phone)
 * starts from what was on screen. Where the scroll hands it back (instant), the styles take over as they stand:
 * transitions stay off for that frame, so scrubbing back is as exact as scrubbing forward.
 */
function release(el: HTMLElement, instant = false) {
  // All of them, whatever the cache holds, so nothing written before (a reloaded module, in development) stays behind
  for (const prop of PROPS) el.style.removeProperty(prop);
  written.clear();
  cancelAnimationFrame(unlocking);
  if (!instant) el.removeAttribute('data-docking');
  else if (el.hasAttribute('data-docking')) {
    unlocking = requestAnimationFrame(() => {
      if (!written.size && !move) el.removeAttribute('data-docking');
    });
  }
}

/**
 * Draws a look, or (look null) leaves the box to the styles at the top while still setting how much of it shows.
 * data-docking turns the Island's transitions off: whatever island.ts draws, it draws exactly.
 */
function paint(el: HTMLElement, look: Look | null, alpha: number) {
  cancelAnimationFrame(unlocking);
  if (!el.hasAttribute('data-docking')) el.setAttribute('data-docking', '');
  set(el, 'transform', look ? `translate(${look.x.toFixed(2)}px, ${look.y.toFixed(2)}px)` : null);
  set(el, 'width', look ? `${look.w.toFixed(2)}px` : null);
  set(el, 'height', look ? `${look.h.toFixed(2)}px` : null);
  set(el, 'border-radius', look ? `${look.r.toFixed(2)}px` : null);
  set(el, '--dock', look ? look.dock.toFixed(3) : null);
  set(el, '--row', look ? `${look.row.toFixed(2)}px` : null);
  set(el, '--glide', look ? look.glide.toFixed(3) : null);
  set(el, '--label', look ? look.label.toFixed(3) : null);
  set(el, 'opacity', alpha < 0.999 ? Math.max(0, alpha).toFixed(3) : null);
}

/** Draws the Island for the current scroll, holds and move. */
function draw(el: HTMLElement) {
  const to = goal();
  if (move) {
    const t = performance.now() - move.t0;
    if (move.kind === 'fly') {
      if (t < SPRING_MS) {
        paint(el, fly(move.from, to ?? TOP, t), 1);
        return schedule();
      }
    } else {
      const { out } = ease();
      const fromDock = move.from.dock > 0.5;
      const leave = fromDock ? HANDOFF.leaveDock : HANDOFF.leaveTop;
      const reach = to ? HANDOFF.reachDock : HANDOFF.reachTop;
      if (t < leave) {
        paint(el, move.from, move.from.alpha * (1 - out(t / leave)));
        return schedule();
      }
      if (t < leave + reach) {
        paint(el, to, (to ? to.alpha : 1) * out((t - leave) / reach));
        return schedule();
      }
    }
    move = null;
  }
  if (to) paint(el, to, to.alpha);
  else release(el, true);
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(tick);
}

function tick() {
  frame = 0;
  const el = islandEl();
  if (el && move) draw(el);
}

/** Timed states for the Island's styles (Island.module.css), each for the length of the spring. */
let lifting = 0;

/** The Island's styles are still moving it: a transition on its box, row, lens, name or glyph (not the menu's). */
function settling(el: HTMLElement) {
  return el.getAnimations({ subtree: true }).some(a => {
    const target = a.effect instanceof KeyframeEffect ? a.effect.target : null;
    const hover = a instanceof CSSTransition && a.transitionProperty === 'scale';
    return a.playState === 'running' && !hover && target instanceof Element && !target.closest('nav');
  });
}

/**
 * Draws the Island. When a hold starts or ends (animate), the Island moves between the top and the phone:
 * - Out of the phone, flying: its styles spring it to the top. data-lifting eases the row and the lens to the pill's
 *   sizes on the way.
 * - Back in, flying: island.ts flies it, from what is on screen to wherever the scroll has the phone by then.
 * - Either way, where it hands off: the place it leaves fades out, then the place it reaches fades in.
 * And when the scroll takes the Island while its styles are still moving it (the menu closing just before the
 * phone arrives), it moves from what is on screen the same way, rather than cutting to the scroll's place.
 */
function render(animate: boolean) {
  const el = islandEl();
  if (!el) return;
  // island.ts is drawing it: a move, or a look written to its style
  const driven = move !== null || written.size > 0;
  if (!animate) {
    if (!driven && goal() && settling(el)) {
      move = { kind: moves.scroll, t0: performance.now(), from: measure(el) };
    }
  } else {
    const to = goal();
    if (!to && driven && moves.hold === 'fly') {
      move = null;
      window.clearTimeout(lifting);
      el.setAttribute('data-lifting', '');
      lifting = window.setTimeout(() => el.removeAttribute('data-lifting'), SPRING_MS);
      release(el);
      return;
    }
    if (to || driven) move = { kind: to ? moves.hold : 'fade', t0: performance.now(), from: measure(el) };
    if (to && moves.hold === 'fly') {
      window.clearTimeout(lifting);
      el.removeAttribute('data-lifting');
    }
  }
  draw(el);
}

/**
 * 0 is the Island at the top of the page; 1 is docked exactly onto rect. scroll says how the scroll moves it between
 * the two, and hold how a hold takes it out of the phone and back.
 */
export function dockIsland(next: number, nextRect: IslandRect | null, scroll: DockMove = 'fly', hold = scroll) {
  const value = clamp01(next);
  const same = scroll === moves.scroll && hold === moves.hold;
  if (value === amount && (!nextRect || value === 0) && same) return;
  amount = value;
  if (nextRect) rect = nextRect;
  if (!same) moves = { scroll, hold };
  render(false);
}

/** Holds the Island at the top of the page for a reason, or lets it dock again. */
export function suspendDock(reason: Hold, on: boolean) {
  if (on === holds.has(reason)) return;
  if (on) holds.add(reason);
  else holds.delete(reason);
  render(true);
}

// Keyboard focus brings the Island out of the dock; it docks again once focus has left. A click doesn't:
// the menu it opens holds the Island already, and a button keeps focus after a click.
if (typeof document !== 'undefined') {
  // A frame later, and only if focus has settled outside the Island: focus that moves on can move the page too
  // (the browser scrolls a link into view, Work keeps it in sight), and the stage sets the dock for the new place
  // first. Otherwise the Island would start back into a phone that is about to leave.
  const focusLeft = () =>
    requestAnimationFrame(() => {
      if (!islandEl()?.contains(document.activeElement)) suspendDock('focus', false);
    });
  document.addEventListener('focusin', event => {
    const island = islandEl();
    const target = event.target;
    if (island && target instanceof Element && island.contains(target)) {
      suspendDock('focus', target.matches(':focus-visible'));
    } else focusLeft();
  });
  document.addEventListener('focusout', event => {
    const island = islandEl();
    const next = event.relatedTarget;
    // Moving between the button and the menu's links, the focusin that follows decides.
    if (island && next instanceof Element && island.contains(next)) return;
    focusLeft();
  });
}

let away = false;

/** Steps the Island out of the way (under the Mac menu bar, or beside a phone it doesn't dock into) or brings it back. */
export function hideIsland(next: boolean) {
  if (next === away) return;
  away = next;
  islandEl()?.toggleAttribute('data-away', next);
}

let locked = true;

/** Compact while the lock screen is up; the name arrives once the page unlocks. */
export function setIslandLocked(next: boolean) {
  if (next === locked) return;
  locked = next;
  islandEl()?.toggleAttribute('data-locked', next);
}
