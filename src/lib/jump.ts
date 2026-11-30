'use client';

import { at, BEAT, unitPx } from './beats';
import { gsap, ScrollTrigger } from './gsap';
import { prefersReducedMotion } from './hooks';
import { suspendDock } from './island';
import { getLenis } from './scroll';

/**
 * Navigation that reads as navigation. A long jump (from the menu, the
 * footer's Lock screen, or 'Scroll to unlock' under reduced motion) never
 * fast-forwards the story through the stage: a veil in the destination's
 * color fades in, the page cuts to the target, and the veil fades away. Short
 * hops scroll. Focus always lands on the destination, so keyboard and screen
 * reader users arrive where they asked.
 */

export type Veil = 'paper' | 'sky';

/** A section (selector), a scroll position (px), or a function that finds the position in the current layout. */
type Target = string | number | (() => number);

const VEIL: Record<Veil, string> = {
  paper: 'var(--paper)',
  // The CSS sky, which matches the live wallpaper's first frame.
  sky: 'var(--daybreak)',
};

interface JumpOptions {
  /** The color the cut passes through: the destination's own background. */
  veil?: Veil;
  /** Element (or selector) to focus on arrival. */
  focus?: string | HTMLElement | null;
  /** Runs at the cut, while the veil covers the page. */
  onLand?: () => void;
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Gentle at both ends and never rushed in between, so the opening reads at an even pace. */
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

let veilEl: HTMLDivElement | null = null;

function veil() {
  if (veilEl?.isConnected) return veilEl;
  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.dataset.veil = '';
  // Under the Island (z-index 50), over everything else.
  el.style.cssText = 'position:fixed;inset:0;z-index:45;pointer-events:none;opacity:0;visibility:hidden';
  document.body.appendChild(el);
  veilEl = el;
  return el;
}

function resolveY(target: Target) {
  if (typeof target === 'function') return target();
  if (typeof target === 'number') return target;
  const el = document.querySelector<HTMLElement>(target);
  return el ? el.getBoundingClientRect().top + window.scrollY : window.scrollY;
}

/** Moves the page instantly and lets every ScrollTrigger catch up in the same frame. */
function place(y: number) {
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
  ScrollTrigger.update();
}

/**
 * The scroll where nothing on screen changes: the Work sheet's hold (BEAT.workHold), from where it pins, its last
 * row on screen, to where Contact starts to slide over it. A rest for someone scrolling, and nothing to watch on the
 * way somewhere else, so a glide crosses it in one frame and a jump's length leaves it out.
 */
function still(from: number, to: number) {
  const work = document.getElementById('work');
  const sheet = work?.querySelector<HTMLElement>('[data-sheet]');
  const contact = document.getElementById('contact');
  if (!work || !sheet || !contact) return { at: 0, length: 0 };
  const y = window.scrollY;
  const pin = work.getBoundingClientRect().top + y + Math.max(0, sheet.offsetHeight - unitPx());
  const slide = contact.getBoundingClientRect().top + y - window.innerHeight;
  // The part of it between from and to, and how far along the way it starts
  const lo = Math.max(Math.min(from, to), pin);
  const hi = Math.min(Math.max(from, to), slide);
  if (hi <= lo) return { at: 0, length: 0 };
  return { at: to > from ? lo - from : from - hi, length: hi - lo };
}

/** An animated scroll in flight: the unlock, or a short hop. */
interface Glide {
  /** Where it ends, found in the current layout. */
  to: () => number;
  seconds: number;
  ease: (t: number) => number;
  /** Runs when it arrives. */
  done: () => void;
  /** How far along its curve (0 to 1) the last frame drawn was. */
  at: number;
}

let gliding: Glide | null = null;
/** The Island control the visitor moved keyboard focus to while a glide played: its landing leaves focus there. */
let kept: Element | null = null;

/** Scrolls to a target along an eased curve. A resize on the way doesn't stop it (glideInFlight). */
function glide(to: () => number, seconds: number, ease: (t: number) => number, done: () => void) {
  kept = null;
  play({ to, seconds, ease, done, at: 0 }, 0);
}

/** Plays a glide from a point of its curve (0 to 1) to its end, so a glide carried on keeps the pace it had. */
function play(g: Glide, from: number) {
  const lenis = getLenis();
  if (!lenis || from >= 0.999) {
    if (gliding === g) gliding = null;
    place(g.to());
    g.done();
    return;
  }
  const e0 = g.ease(from);
  g.at = from;
  gliding = g;
  // Where Lenis eases from and to: its own position, and the target rounded and kept on the page.
  const start = lenis.animatedScroll;
  const end = Math.min(Math.max(0, Math.round(g.to())), lenis.limit);
  const distance = Math.abs(end - start);
  const rest = still(start, end);
  lenis.scrollTo(end, {
    duration: g.seconds * (1 - from),
    // Lenis hands its easing the linear progress of each frame it draws: that's where a resize finds the glide.
    // The curve runs over what moves on screen; reaching the still stretch, the glide is across it in one frame.
    easing: t => {
      g.at = from + (1 - from) * t;
      const moved = ((g.ease(g.at) - e0) / (1 - e0)) * (distance - rest.length);
      return distance ? (moved + (rest.length && moved >= rest.at ? rest.length : 0)) / distance : 1;
    },
    userData: { glide: g },
    onComplete: () => {
      if (gliding === g) gliding = null;
      g.done();
    },
  });
}

/**
 * For place.ts, which stops any scroll in flight when it moves the page into a new layout (a window resized, a
 * phone rotated). Read before that, it gives the call that carries the glide in flight on to its end in the new
 * layout, or null if there's none or a wheel, a touch, a jump or keyboard focus has taken over from it.
 */
export function glideInFlight(): (() => void) | null {
  const g = gliding;
  const lenis = getLenis();
  if (!g || !lenis || lenis.isScrolling !== 'smooth' || lenis.userData.glide !== g) return null;
  return () => play(g, g.at);
}

/**
 * Keyboard focus that moves while a glide plays takes over from it, as a wheel or a touch does. Moved onto the page,
 * or into the Island's open menu, it stops the glide where the page is: the browser has already brought the element
 * into view, and carried on, the glide would pull the page away from it (or close the menu as the page moved), then
 * move focus to its own destination. Moved to the Island's pill, which stays at the top, it lets the glide play on to
 * its rest, and the landing leaves focus there. A glide's own landing clears `gliding` first, so it never counts.
 */
if (typeof document !== 'undefined') {
  document.addEventListener('focusin', event => {
    const lenis = getLenis();
    const el = event.target;
    if (!gliding || !lenis || lenis.userData.glide !== gliding) return;
    if (!(el instanceof Element) || !el.matches(':focus-visible')) return;
    if (el.closest('[data-island]') && !el.closest('#island-menu')) {
      kept = el;
      return;
    }
    gliding = null;
    // Stopped and started, Lenis rests where the page now is. scrollTo() can't do it: it ignores a target equal to
    // the glide's last frame, which is where the page still is when the focused element was already in view.
    lenis.stop();
    lenis.start();
    ScrollTrigger.update();
  });
}

function land(focus: JumpOptions['focus'], tries = 4) {
  // Focus the visitor moved to the Island while the glide played stays where they put it.
  const visitor = kept;
  kept = null;
  if (visitor && document.activeElement === visitor) return;
  const el = typeof focus === 'string' ? document.querySelector<HTMLElement>(focus) : focus;
  if (!el) return;
  if (!el.matches('a[href], button, input, textarea, select, [tabindex]')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  // A destination revealed this frame can't take focus until its styles apply: try again next frame.
  if (document.activeElement !== el && tries > 1) requestAnimationFrame(() => land(el, tries - 1));
}

/** Go to a section (selector) or a scroll position (px, or a function that finds it). */
export function jumpTo(target: Target, { veil: tone = 'paper', focus, onLand }: JumpOptions = {}) {
  // Focus left on the Island by a glide this jump replaces is no reason to keep it there.
  kept = null;
  const y = resolveY(target);
  const reduced = prefersReducedMotion();
  const far = Math.abs(y - window.scrollY) - still(window.scrollY, y).length > window.innerHeight * 1.5;
  const arrive = () => {
    onLand?.();
    land(focus);
  };

  if (!far) {
    if (!getLenis() || reduced) {
      place(y);
      arrive();
      return;
    }
    glide(() => resolveY(target), 0.9, easeInOutCubic, arrive);
    return;
  }

  // Long jumps cut behind a veil. GSAP drives the fades, so they still
  // play under reduced motion, which zeroes CSS transitions.
  const el = veil();
  el.style.background = VEIL[tone];
  gsap.killTweensOf(el);
  // The Island holds still through the cut, instead of chasing the phone it's docked into.
  suspendDock('jump', true);
  gsap.to(el, {
    autoAlpha: 1,
    duration: 0.18,
    ease: 'power2.out',
    onComplete: () => {
      // Found again at the cut, in case the window was resized while the veil came in.
      place(resolveY(target));
      onLand?.();
      suspendDock('jump', false);
      // Two frames for every scrubbed timeline to render at the destination.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          gsap.to(el, { autoAlpha: 0, duration: 0.3, ease: 'power2.inOut' });
          land(focus);
        })
      );
    },
  });
}

/** 'Scroll to unlock': the one long animated scroll on the page, because it plays the opening. */
export function unlock() {
  // Under reduced motion there's no sunrise to play: like any long jump, the page cuts to the collage behind a paper
  // veil. The collage's place is found at the cut, in case the window changed size as the veil came in.
  if (prefersReducedMotion()) {
    jumpTo(() => at(BEAT.unlocked), { veil: 'paper', focus: '#stage-title' });
    return;
  }
  const done = () => land('#stage-title');
  glide(() => at(BEAT.unlocked), 3.2, easeInOutSine, done);
}

/** Restarts the lock screen's entrance: the clock rises again and the banner arrives again. */
export function restartLockEntrance() {
  const lock = document.querySelector<HTMLElement>('[data-lock]');
  if (!lock) return;
  lock.removeAttribute('data-ready');
  void lock.offsetWidth;
  lock.setAttribute('data-ready', '');
}

/** The footer's 'Lock screen': back to where the page began, locked again. */
export function relock() {
  jumpTo(0, { veil: 'sky', focus: '[data-unlock]', onLand: restartLockEntrance });
}
