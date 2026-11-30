'use client';

import { ScrollTrigger } from './gsap';
import { glideInFlight } from './jump';
import { getLenis } from './scroll';

/**
 * Keeps the visitor's place when the viewport changes size: a window resized,
 * DevTools docked, a phone or tablet rotated. The story is measured in
 * viewport heights (src/lib/beats.ts) but the browser keeps the scroll in
 * pixels, so without this a new height lands on another beat, and a page that
 * gets shorter throws a reader in Work to the bottom.
 *
 * So this module, not ScrollTrigger, refreshes the page on resize. When the
 * viewport changes, the place is read in the old layout's terms, found again
 * in the new layout, and the page goes there before ScrollTrigger measures,
 * so every trigger refreshes at the same beat: nothing scrubs past, and no
 * gesture replays or rewinds. A mobile toolbar coming and going changes
 * neither the small nor the large viewport, so it leaves the page alone.
 */

type Section = 'work' | 'contact';

interface Viewport {
  width: number;
  /** 100svh, one unit of the beat sheet. */
  svh: number;
  /** 100lvh, how far a sheet travels as it slides up over the section before it. */
  lvh: number;
}

interface Layout extends Viewport {
  /** Where each section starts on the page. */
  work: number;
  contact: number;
  /** Where the Work sheet pins, its last row on screen. It rests there until Contact starts to slide over it. */
  rest: number;
  /** The furthest the page scrolls. */
  end: number;
}

/** A place in the story, in terms that hold in any viewport. */
type Place =
  /** The lock screen and the stage: the beat, in units of 100svh. */
  | { at: 'beat'; beat: number }
  /** A sheet sliding up over the section before it: how far it has come, 0 to 1. */
  | { at: 'arriving'; section: Section; progress: number }
  /** Reading a section: px from its top. */
  | { at: 'reading'; section: Section; offset: number }
  /** The Work sheet at rest (BEAT.workHold): how far through the hold, 0 to 1. */
  | { at: 'resting'; progress: number }
  /** The bottom of the page. */
  | { at: 'end' };

let layout: Layout | null = null;
/** The last place restored, kept exact (rather than read back from a rounded scroll) until the visitor moves. */
let restored: { y: number; place: Place } | null = null;
let probes: { svh: HTMLElement; lvh: HTMLElement } | null = null;

function probe(height: string) {
  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `position:fixed;top:0;left:0;width:0;height:100vh;height:${height};visibility:hidden;pointer-events:none`;
  document.body.appendChild(el);
  return el;
}

function viewport(): Viewport {
  probes ??= { svh: probe('100svh'), lvh: probe('100lvh') };
  return {
    width: window.innerWidth,
    svh: probes.svh.offsetHeight || window.innerHeight,
    lvh: probes.lvh.offsetHeight || window.innerHeight,
  };
}

function measure(): Layout {
  const y = window.scrollY;
  const top = (id: Section) => {
    const el = document.getElementById(id);
    return el ? el.getBoundingClientRect().top + y : Infinity;
  };
  const view = viewport();
  const work = top('work');
  // The sheet pins once its bottom meets the viewport's bottom (Work.module.css).
  const sheet = document.querySelector<HTMLElement>('#work [data-sheet]');
  return {
    ...view,
    work,
    contact: top('contact'),
    rest: work + Math.max(0, (sheet?.offsetHeight ?? 0) - view.svh),
    end: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
  };
}

/** The Work sheet's hold, in px: from where it pins to where Contact starts to slide over it. */
const holdOf = (at: Layout) => Math.max(0, at.contact - at.lvh - at.rest);

function placeAt(y: number, at: Layout): Place {
  // Lenis follows the page's height as it changes (a sent message makes Contact taller).
  if (y >= (getLenis()?.limit ?? at.end) - 1) return { at: 'end' };
  for (const section of ['contact', 'work'] as const) {
    const top = at[section];
    if (y >= top) {
      if (section === 'work' && y > at.rest) {
        const hold = holdOf(at);
        return { at: 'resting', progress: hold ? (y - at.rest) / hold : 0 };
      }
      return { at: 'reading', section, offset: y - top };
    }
    if (y > top - at.lvh) return { at: 'arriving', section, progress: (y - (top - at.lvh)) / at.lvh };
  }
  return { at: 'beat', beat: y / at.svh };
}

function positionOf(place: Place, at: Layout) {
  let y = at.end;
  if (place.at === 'beat') y = Math.min(place.beat * at.svh, at.work - at.lvh);
  else if (place.at === 'arriving') y = at[place.section] - at.lvh * (1 - place.progress);
  else if (place.at === 'resting') y = at.rest + holdOf(at) * place.progress;
  else if (place.at === 'reading') {
    y = at[place.section] + place.offset;
    // Still reading the Work sheet when it got shorter: at most where it pins, so the whole hold is still to come.
    if (place.section === 'work') y = Math.min(y, at.rest);
  }
  return Math.round(Math.min(Math.max(0, y), at.end));
}

/**
 * Where the page is headed: Lenis's target, which a resize that shortens the page hasn't clamped
 * yet (the browser's scroll event for that arrives after the resize), and which is where a wheel
 * flick still in flight would have come to rest.
 */
const scrollPosition = () => getLenis()?.targetScroll ?? window.scrollY;

/** Puts the page at a place in the current layout, and measures everything there. */
function goTo(place: Place) {
  // An animated scroll on its way (the unlock, a short hop) is read before the move below stops it, and carried on.
  const resume = glideInFlight();
  const y = positionOf(place, measure());
  restored = { y, place };
  // The page goes to its place first, so every trigger refreshes at the same beat.
  window.scrollTo({ top: y, behavior: 'instant' });
  ScrollTrigger.refresh();
  const lenis = getLenis();
  if (lenis) {
    // Lenis learns the new page height and drops anything it was still easing toward.
    lenis.dimensions.resize();
    lenis.scrollTo(y, { immediate: true, force: true });
  }
  resume?.();
}

/** Whether the viewport has changed size since a layout was measured. */
function changed(now: Viewport, then: Viewport) {
  return now.width !== then.width || Math.abs(now.svh - then.svh) >= 1 || Math.abs(now.lvh - then.lvh) >= 1;
}

// A refresh costs a few milliseconds, so the page settles into every size, even
// while a window edge is dragged, before the frame paints.
function onResize() {
  if (!layout || !changed(viewport(), layout)) return;
  // A layout measured with no height (a tab or frame not shown yet) has every section at the top and no place to
  // keep: the page stays where it is and is measured again.
  if (layout.svh < 1) {
    getLenis()?.dimensions.resize();
    ScrollTrigger.refresh();
    return;
  }
  const y = scrollPosition();
  goTo(restored && Math.abs(y - restored.y) < 1 ? restored.place : placeAt(y, layout));
}

function onRefresh() {
  layout = measure();
}

/**
 * ScrollTrigger.refresh() for anything but a resize: a section changed height, fonts arrived. A browser fires
 * 'resize' at its next frame, so the viewport can have changed already with that event still to come. A plain
 * refresh then would measure the new layout with the page still at the old one's scroll, and the resize would find
 * nothing left to do. So a change still to be handled is handled first, the way the resize would.
 */
export function refreshInPlace() {
  if (layout && changed(viewport(), layout)) onResize();
  else ScrollTrigger.refresh();
}

/** Keeps the visitor's place across viewport changes. Returns the function that stops it. */
export function keepPlace() {
  // ScrollTrigger's own refresh on resize would measure before the page is back in its place.
  ScrollTrigger.config({ autoRefreshEvents: 'DOMContentLoaded,load' });
  layout = measure();
  window.addEventListener('resize', onResize);
  // A window resized while this tab was in the background.
  document.addEventListener('visibilitychange', onResize);
  ScrollTrigger.addEventListener('refresh', onRefresh);
  return () => {
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onResize);
    ScrollTrigger.removeEventListener('refresh', onRefresh);
    ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load,resize' });
    layout = null;
    restored = null;
  };
}
