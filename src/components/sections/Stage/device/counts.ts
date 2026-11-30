import { gsap } from '@/src/lib/gsap';

/**
 * The demo app's one source of truth for how much is done. Every number on
 * screen that depends on it (the ring, 'N of 8', 'N left', the sidebar badge,
 * today's bar and the week's total) is written here, so they always agree.
 * The page starts at 3 done; a swipe on the phone makes 4 and the command
 * palette on the desktop makes 5.
 */

export const TOTAL = 8;
export const START_DONE = 3;
export const RING = 2 * Math.PI * 34;
/** Tasks done on each day of a typical week, Monday first. */
export const PAST_WEEK = [5, 7, 6, 8, 4, 6, 3];

/** What the command palette types, and the word its results mark. */
export const QUERY = 'done';

const STUB = 0.06;

/** Swaps still in flight, so a newer one can stop them before they write their text. */
const swaps = new WeakMap<Element, gsap.core.Timeline>();

/** Puts a number back at rest: no swap running, nothing left on its style. Only a swap leaves style behind. */
function settle(el: HTMLElement) {
  const swap = swaps.get(el);
  if (!swap) return;
  swap.kill();
  swaps.delete(el);
  gsap.set(el, { clearProps: 'transform,opacity' });
}

function swapText(el: Element | null, text: string, animate: boolean) {
  if (!(el instanceof HTMLElement)) return;
  // A swap in flight may not have written its text yet. Settle it first, so the
  // check below compares against the text that is actually staying.
  settle(el);
  if (el.textContent === text) return;
  // A number that isn't drawn (the progress card on the desktop) is simply written: to animate it, GSAP would
  // first measure it by moving it out of its line and back.
  if (!animate || !el.getClientRects().length) {
    el.textContent = text;
    return;
  }
  // Like an odometer: the old number leaves and the new one follows it in, moving up when the number rises and down
  // when it falls, so 'N left' counts down and a task undone rolls back.
  const shift = parseInt(text, 10) < parseInt(el.textContent ?? '', 10) ? -60 : 60;
  const swap = gsap
    .timeline({ onComplete: () => settle(el) })
    .to(el, { yPercent: -shift, opacity: 0, duration: 0.09, ease: 'power2.in' })
    .call(() => {
      el.textContent = text;
    })
    // Its start is drawn only when its turn comes: drawn at once (a fromTo's default), it would hide the old number
    // before that one moves.
    .fromTo(
      el,
      { yPercent: shift, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.11, ease: 'power2.out', immediateRender: false }
    );
  swaps.set(el, swap);
}

export function setDone(app: HTMLElement, done: number, animate = true) {
  const previous = Number(app.dataset.done ?? START_DONE);
  app.dataset.done = String(done);
  const changed = previous !== done;
  const move = animate && changed;

  const ring = app.querySelector<SVGCircleElement>('[data-ring]');
  if (ring) {
    const dash = `${(RING * done) / TOTAL} ${RING}`;
    gsap.killTweensOf(ring);
    if (move) gsap.to(ring, { attr: { 'stroke-dasharray': dash }, duration: 0.5, ease: 'power3.out' });
    else ring.setAttribute('stroke-dasharray', dash);
  }

  swapText(app.querySelector('[data-done-count]'), String(done), move);
  swapText(app.querySelector('[data-left]'), String(TOTAL - done), move);
  app.querySelectorAll('[data-badge]').forEach(badge => swapText(badge, String(TOTAL - done), move));

  const bar = app.querySelector<HTMLElement>('[data-week-today] i');
  if (bar) {
    const height = `${Math.max(done / TOTAL, STUB) * 100}%`;
    gsap.killTweensOf(bar);
    if (move) gsap.to(bar, { height, duration: 0.5, ease: 'power3.out' });
    else bar.style.height = height;
  }
  // The week's total waits, like the week, until the visitor's day is known.
  const sum = app.querySelector<HTMLElement>('[data-week-sum]');
  if (sum?.dataset.past !== undefined) swapText(sum, `${Number(sum.dataset.past) + done} done`, move);
}
