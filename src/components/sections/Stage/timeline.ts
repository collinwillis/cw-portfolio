import type { IconId } from '@/src/components/ui/AppIcon';
import { at, BEAT, STAGE_UNITS, unitPx } from '@/src/lib/beats';
import { gsap, ScrollTrigger } from '@/src/lib/gsap';
import { dockIsland, hideIsland } from '@/src/lib/island';
import { QUERY, START_DONE, setDone } from './device/counts';
import {
  FULL_CLIP,
  HOME_GRID,
  HOME_WIDGET,
  ICON_RADIUS,
  PHONE,
  PHONE_ISLAND,
  TODAY,
  TODAY_CLIP,
  homeSlotOf,
} from './device/geometry';

/**
 * The stage's choreography. One scrubbed timeline carries every spatial
 * move, measured in beats (src/lib/beats.ts; 1 unit = 100svh of scroll):
 *
 *   0.62 - 1.00  the title rises on paper under the last of the sunrise
 *   0.70 - 1.75  pieces of the work fly in, one after another; the caption follows
 *   1.75 - 2.45  rest: the collage, drifting only with the scroll
 *   2.45 - 2.96  the page shrinks into a phone; each piece closes into its icon
 *   2.98 - 3.30  the phone wakes: the Island docks, Today appears, the demo is introduced
 *   3.30 - 3.42  rest: the home screen
 *   3.42         timed: a tap on Today, and the app opens out of its icon
 *   3.62         Phones
 *   3.90         timed: a swipe completes a task
 *   4.30 - 5.20  the phone widens into a browser, resting on the 600 and 900 breakpoints
 *   5.45 - 5.80  the browser becomes a desktop app under the Mac's menu bar
 *   5.95         timed: the command palette completes a task (done by 6.67 however the scroll goes)
 *   6.67 - 6.80  rest on the result
 *
 * Timed gestures play at human speed once the scroll reaches their beat, but
 * never fall behind it, rewind quickly on the way back (keeping pace the same
 * way, so they have finished before the move before them; the palette rewinds
 * only its result, and finishes closing once it has begun), and complete if the scroll leaves forward. The device
 * is a function of one number, m (0 phone, 1 browser, 2 desktop), so scrubbing backwards is exact.
 */

type Layout = 'side' | 'stacked' | 'phone';

interface Frame {
  w: number;
  h: number;
  r: number;
}

interface Placement {
  cx: number;
  cy: number;
  s: number;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Geometry {
  vw: number;
  /** The small viewport height: everything placed here stays visible with a mobile toolbar shown. */
  vh: number;
  /** The viewport element's full height (100lvh). */
  full: number;
  layout: Layout;
  /** The title and its caption, which the collage keeps clear of. */
  band: Rect;
  /** The share by which the collage opens out from the title's center while it rests (restDrift). */
  drift: number;
  frames: { phone: Frame; browser: Frame; desktop: Frame };
  phone: Placement;
  browser: Placement;
  desktop: Placement;
}

const PHONE_FRAME: Frame = { w: PHONE.w, h: PHONE.h, r: PHONE.r };
/** Tablets and up: a laptop-sized browser, then a desktop window that hugs its content. */
const WIDE = { browser: { w: 1280, h: 800, r: 12 }, desktop: { w: 1200, h: 680, r: 12 } };
/** Phones: the browser fills the screen at md, then runs past the right edge to 1000, like the desktop window, which is shown cropped. */
const NARROW = { browser: { w: 1000, h: 940, r: 12 }, desktop: { w: 1000, h: 930, r: 12 } };
const TOOLBAR = { browser: 46, desktop: 40 };
const BREAKPOINTS = { md: 600, lg: 900 };
/** How far out a piece's clip starts, so it never cuts the piece's shadow. */
const OPEN = 120;
const SLIDE = 110;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 2.2);

function fit(frame: Frame, box: Box): Placement {
  return { cx: box.x + box.w / 2, cy: box.y + box.h / 2, s: Math.min(box.w / frame.w, box.h / frame.h) };
}

/* ---------- The collage at rest ---------- */

/**
 * Room the collage keeps, in px: above the title, below its caption and beside them, between pieces,
 * under the page's Island, and above the bottom edge.
 */
const ROOM = { above: 28, below: 24, beside: 24, piece: 20, island: 64, bottom: 16 };
/** The smallest the pieces are drawn, relative to their drawn size. */
const MIN_UNIT = 0.3;

/** A column of pieces at the left margin and one piece at the right, on one side of the title. */
interface Cluster {
  left: string[];
  right: string;
}

/**
 * Phones, most pieces first. The second browser piece needs a small tablet's width, and on short
 * phones TaxAct sits out rather than shrink everything.
 */
const PHONE_PLANS: { minWidth: number; up: Cluster; down: Cluster }[] = [
  {
    minWidth: 600,
    up: { left: ['american', 'taxact'], right: 'henri' },
    down: { left: ['fred', 'consumer'], right: 'bilfinger' },
  },
  { minWidth: 0, up: { left: ['american', 'taxact'], right: 'henri' }, down: { left: ['fred'], right: 'bilfinger' } },
  { minWidth: 0, up: { left: ['american'], right: 'henri' }, down: { left: ['fred'], right: 'bilfinger' } },
];

interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Each piece's drawn size, by id. */
type Sizes = Map<string, { w: number; h: number }>;

/** Whether this layout shows the piece: short screens hide two in CSS, and phones leave out what doesn't fit. */
function isShown(el: HTMLElement) {
  const body = el.querySelector<HTMLElement>('[data-piece-body]');
  return !body || getComputedStyle(body).visibility !== 'hidden';
}

/** The most a piece may grow, relative to its drawn size. The layout then fits the pieces to the screen. */
function pieceUnit(layout: Layout, vw: number, vh: number) {
  // Large screens grow the collage with them, so it keeps the density it has at 1440 x 900.
  if (layout === 'side') return Math.min(1.45, vh / 860, Math.max(1, vw / 1440));
  if (layout === 'stacked') return Math.min(1.25, vw / 960, vh / 1000);
  return vw >= 600 ? 0.82 : 0.66;
}

/** The title and its caption as one rect, in the viewport's pixels. Layout boxes, so no transform moves it. */
function titleBand(viewport: HTMLElement): Rect {
  const title = viewport.querySelector<HTMLElement>('[data-title-text]')!;
  const caption = viewport.querySelector<HTMLElement>('[data-caption]')!;
  // The text's own width, not its full-width block's (scaled back while the Work sheet recedes the stage)
  const span = (el: HTMLElement) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const text = range.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const scale = box.width / el.offsetWidth || 1;
    const left = el.offsetLeft + (text.left - box.left) / scale;
    return { left, right: left + text.width / scale };
  };
  const a = span(title);
  const b = span(caption);
  return {
    left: Math.min(a.left, b.left),
    right: Math.max(a.right, b.right),
    top: title.offsetTop,
    bottom: caption.offsetTop + caption.offsetHeight,
  };
}

/**
 * One side of the title on a phone: the left column stacks down from the top, and the right piece is
 * lowered into a diagonal. It sits beside a left piece only where both fit across the screen; otherwise
 * it waits below it. Nothing overlaps and nothing bleeds.
 */
function phoneCluster(cluster: Cluster, u: number, sizes: Sizes, vw: number, margin: number, room: number, extra = 0) {
  const gap = ROOM.piece;
  const inner = vw - 2 * margin;
  const scaled = (id: string) => ({ id, w: sizes.get(id)!.w * u, h: sizes.get(id)!.h * u, x: margin, y: 0 });
  let y = 0;
  const left = cluster.left.map(id => {
    const piece = { ...scaled(id), y };
    y += piece.h + gap;
    return piece;
  });
  const column = y - gap;
  const right = scaled(cluster.right);
  right.x = vw - margin - right.w;
  // A left piece the right one can't sit beside, at this height
  const blocks = (p: (typeof left)[number], at: number) =>
    p.w + gap + right.w > inner && at < p.y + p.h + gap && at + right.h + gap > p.y;
  let lowest = 0;
  for (const p of left) if (blocks(p, lowest)) lowest = p.y + p.h + gap;
  // Centered on a taller column, or half its height lower than a single piece, then deeper with any spare room
  const ideal = Math.max(lowest, column > right.h ? (column - right.h) / 2 : right.h / 2) + extra;
  right.y = Math.min(ideal, Math.max(lowest, room - right.h));
  if (left.some(p => blocks(p, right.y))) right.y = lowest;
  const fits = Math.max(column, lowest + right.h) <= room && [...left, right].every(p => p.w <= inner);
  return { pieces: [...left, right], height: Math.max(column, right.y + right.h), fits };
}

/** Phones: lays the pieces out above and below the title and returns their unit. */
function layPhoneCollage(pieces: HTMLElement[], band: Rect, vw: number, vh: number, margin: number) {
  const sizes: Sizes = new Map(
    pieces.map(el => [
      el.dataset.id!,
      { w: Number(el.style.getPropertyValue('--w')), h: Number(el.style.getPropertyValue('--h')) },
    ])
  );
  const rooms = { up: band.top - ROOM.above - ROOM.island, down: vh - ROOM.bottom - band.bottom - ROOM.below };
  const cap = pieceUnit('phone', vw, vh);
  const plans = PHONE_PLANS.filter(plan => vw >= plan.minWidth);
  const fits = (plan: (typeof PHONE_PLANS)[number], u: number) =>
    phoneCluster(plan.up, u, sizes, vw, margin, rooms.up).fits &&
    phoneCluster(plan.down, u, sizes, vw, margin, rooms.down).fits;
  const units = plans.map(plan => {
    if (!fits(plan, MIN_UNIT)) return 0;
    if (fits(plan, cap)) return cap;
    let lo = MIN_UNIT;
    let hi = cap;
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (fits(plan, mid)) lo = mid;
      else hi = mid;
    }
    return lo;
  });
  // More pieces win, unless they'd be drawn noticeably smaller
  const best = Math.max(...units);
  const index = units.findIndex(u => u > 0 && u >= best * 0.95);
  const placed = new Map<string, { x: number; y: number }>();
  if (index >= 0) {
    const plan = plans[index];
    const u = units[index];
    // Both sides step back from the title by the same amount; any room left deepens the diagonal and pads the edge.
    const tight = {
      up: phoneCluster(plan.up, u, sizes, vw, margin, rooms.up),
      down: phoneCluster(plan.down, u, sizes, vw, margin, rooms.down),
    };
    const back = Math.min(rooms.up - tight.up.height, rooms.down - tight.down.height) / 2;
    for (const side of ['up', 'down'] as const) {
      const room = rooms[side] - back;
      const cluster = phoneCluster(plan[side], u, sizes, vw, margin, room, (room - tight[side].height) / 2);
      const top = side === 'up' ? band.top - ROOM.above - back - cluster.height : band.bottom + ROOM.below + back;
      for (const p of cluster.pieces) placed.set(p.id, { x: p.x, y: top + p.y });
    }
  }
  for (const el of pieces) {
    const at = placed.get(el.dataset.id!);
    el.toggleAttribute('data-off', !at);
    if (!at) continue;
    el.style.setProperty('--x', `${at.x.toFixed(1)}px`);
    el.style.setProperty('--y', `${at.y.toFixed(1)}px`);
  }
  return index >= 0 ? units[index] : MIN_UNIT;
}

/**
 * Larger screens: CSS places the pieces, and the unit is the largest at which every piece stays clear
 * of the title, of the others and of the bottom edge.
 */
function fitCollage(viewport: HTMLElement, pieces: HTMLElement[], band: Rect, vh: number, cap: number) {
  const shown = pieces.filter(isShown);
  const keepOut = {
    left: band.left - ROOM.beside,
    right: band.right + ROOM.beside,
    top: band.top - ROOM.above,
    bottom: band.bottom + ROOM.below,
  };
  const near = (a: Rect, b: Rect, room: number) =>
    a.left < b.right + room && b.left < a.right + room && a.top < b.bottom + room && b.top < a.bottom + room;
  const fits = (u: number) => {
    viewport.style.setProperty('--u', u.toFixed(4));
    // Layout boxes, which no transform moves, to the subpixel: offsetLeft and the like round to whole pixels, which
    // could leave a gap up to a pixel short of the room it checks for.
    const rects = shown.map(el => {
      const style = getComputedStyle(el);
      const left = parseFloat(style.left);
      const top = parseFloat(style.top);
      return { left, top, right: left + parseFloat(style.width), bottom: top + parseFloat(style.height) };
    });
    return rects.every(
      (a, i) =>
        !near(a, keepOut, 0) && a.bottom <= vh - ROOM.bottom && rects.slice(i + 1).every(b => !near(a, b, ROOM.piece))
    );
  };
  if (fits(cap)) return cap;
  let lo = MIN_UNIT;
  let hi = cap;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** Lays the collage out for this screen and sets the unit its pieces are drawn at (--u). */
function layOutCollage(viewport: HTMLElement, layout: Layout, vw: number, vh: number, margin: number): Rect {
  const pieces = Array.from(viewport.querySelectorAll<HTMLElement>('[data-piece]'));
  const band = titleBand(viewport);
  // Where a piece placed below the title can start (CSS reads it on wide screens)
  viewport.style.setProperty('--below-title', `${(band.bottom + ROOM.below).toFixed(1)}px`);
  let unit: number;
  if (layout === 'phone') unit = layPhoneCollage(pieces, band, vw, vh, margin);
  else {
    pieces.forEach(el => el.removeAttribute('data-off'));
    unit = fitCollage(viewport, pieces, band, vh, pieceUnit(layout, vw, vh));
  }
  viewport.style.setProperty('--u', unit.toFixed(4));
  return band;
}

/** How far, on average, the collage opens out from the title while it rests, in px. */
const REST_DRIFT = 4;

/** The center of a piece's layout box, which no transform moves. */
const centerOf = (el: HTMLElement) => ({
  x: el.offsetLeft + el.offsetWidth / 2,
  y: el.offsetTop + el.offsetHeight / 2,
});

/** The share that opens the shown pieces out from the title's center by REST_DRIFT px on average. */
function restShare(viewport: HTMLElement, band: Rect) {
  const shown = Array.from(viewport.querySelectorAll<HTMLElement>('[data-piece]')).filter(isShown);
  const cx = (band.left + band.right) / 2;
  const cy = (band.top + band.bottom) / 2;
  const mean = shown.reduce((sum, el) => sum + Math.hypot(centerOf(el).x - cx, centerOf(el).y - cy), 0) / shown.length;
  return mean > 0 ? REST_DRIFT / mean : 0;
}

/**
 * The page's Island ends 50px down. Where it doesn't dock (short screens, reduced motion) and until it does, the
 * device's top edge keeps 12px below it: the phone's bezel here, the browser's frame in apply().
 */
const UNDER_ISLAND = 62;

function measureStage(viewport: HTMLElement, captions: HTMLElement): Geometry {
  const vw = viewport.clientWidth;
  const full = viewport.clientHeight;
  const vh = Math.min(unitPx() || full, full);
  // The device beside the captions: landscape windows from 1100px (the same test as a CSS media query,
  // scrollbar included), and landscape phones. Everything else stacks them, portrait monitors included.
  const layout: Layout = vw > vh && (window.innerWidth >= 1100 || vh <= 500) ? 'side' : vw < 760 ? 'phone' : 'stacked';
  viewport.dataset.layout = layout;
  viewport.dataset.orient = vw < vh ? 'portrait' : 'landscape';
  viewport.toggleAttribute('data-short', vh <= 500);
  const gutter = captions.offsetLeft;
  const band = layOutCollage(viewport, layout, vw, vh, gutter);
  const drift = restShare(viewport, band);
  const frames = { phone: PHONE_FRAME, ...(layout === 'phone' ? NARROW : WIDE) };
  // In very tall, narrow windows the phone's bezel and buttons stay clear of the edges.
  const fitPhone = (box: Box) => {
    const phone = fit(frames.phone, box);
    phone.s = Math.min(phone.s, (vw - 24) / (PHONE.w + 2 * PHONE.bezel + 6));
    return phone;
  };

  if (layout === 'side') {
    // The phone's screen fills the box's height, from a tenth of the screen down. On shorter screens the box starts
    // lower, just far enough that the bezel (PHONE.bezel per PHONE.h of screen) keeps clear of the page's Island.
    const bottom = vh * 0.9;
    const bezel = PHONE.bezel / PHONE.h;
    const top = Math.max(vh * 0.1, (UNDER_ISLAND + bezel * bottom) / (1 + bezel));
    const phoneBox = { x: 0, y: top, w: vw, h: bottom - top };
    // Landscape phones keep the device close to the captions' narrower column, so it keeps its size.
    const wideX = gutter + captions.offsetWidth + (vh <= 500 ? 40 : 72);
    const wideBox = { x: wideX, y: vh * 0.13, w: vw - wideX - gutter, h: vh * 0.74 };
    return {
      vw,
      vh,
      full,
      layout,
      band,
      drift,
      frames,
      phone: fitPhone(phoneBox),
      browser: fit(frames.browser, wideBox),
      desktop: fit(frames.desktop, wideBox),
    };
  }

  // Captions sit on top; the device takes the space below the tallest caption.
  const top = captions.offsetTop + captions.offsetHeight + 18;
  const box = { x: gutter * 0.75, y: top, w: vw - gutter * 1.5, h: vh - top - Math.max(24, vh * 0.035) };
  // Leave room above the frame for the responsive ruler, which rides 38px above it as it widens.
  const RULER = 34;
  const frameBox = { ...box, y: box.y + RULER, h: box.h - RULER };
  const phone = fitPhone(frameBox);
  const browser = fit(frames.browser, frameBox);
  if (layout === 'stacked') {
    // The wide frames rise toward their captions rather than centering in the space below them.
    const lift = (frame: Frame, p: Placement) => ({
      ...p,
      cy: frameBox.y + (frame.h * p.s) / 2 + (frameBox.h - frame.h * p.s) / 3,
    });
    return {
      vw,
      vh,
      full,
      layout,
      band,
      drift,
      frames,
      phone,
      browser: lift(frames.browser, browser),
      desktop: lift(frames.desktop, fit(frames.desktop, frameBox)),
    };
  }

  // Phones: the sidebar and list fill the screen and the detail runs off the right edge.
  const s = Math.min((vw - box.x - 8) / 600, box.h / frames.desktop.h, 0.62);
  const desktop = { cx: box.x + (frames.desktop.w * s) / 2, cy: box.y + (frames.desktop.h * s) / 2, s };
  return { vw, vh, full, layout, band, drift, frames, phone, browser, desktop };
}

/** The scale a piece flies in at. */
const FLY_SCALE = 1.15;
/**
 * How far past the edge a piece drawn at its own size waits, so not even its shadow shows while the lock screen
 * dissolves. A piece drawn larger casts a larger shadow, so it waits farther out by the same share.
 */
const FLY_CLEAR = 110;

/** Offset that pushes a piece off screen along the ray from the center through it. */
function edgeOffset(el: HTMLElement, g: Geometry) {
  // The unit the piece is drawn at (--u x --d): its box over its unscaled body
  const body = el.querySelector<HTMLElement>('[data-piece-body]');
  const unit = body?.offsetWidth ? el.offsetWidth / body.offsetWidth : 1;
  const clear = FLY_CLEAR * Math.max(1, unit);
  // Half the piece at its fly-in scale, plus room for its shadow
  const rx = (el.offsetWidth * FLY_SCALE) / 2 + clear;
  const ry = (el.offsetHeight * FLY_SCALE) / 2 + clear;
  const ex = el.offsetLeft + el.offsetWidth / 2;
  const ey = el.offsetTop + el.offsetHeight / 2;
  const dx = ex - g.vw / 2;
  const dy = ey - g.vh / 2;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  // The bottom edge is the full viewport's: with a phone's toolbar hidden, the strip below 100svh shows too.
  const tx = ux > 0 ? (g.vw + rx - ex) / ux : ux < 0 ? (-rx - ex) / ux : Infinity;
  const ty = uy > 0 ? (g.full + ry - ey) / uy : uy < 0 ? (-ry - ey) / uy : Infinity;
  const t = Math.min(tx, ty);
  return { x: ux * t, y: uy * t };
}

/**
 * The order the pieces land in. Each flies in along the ray from the screen's center, so where a layout stacks two
 * pieces on nearly the same ray (phones: TaxAct under American; portrait tablets: FRED under American), the one nearer
 * the center lands first, and no piece slides across one that has already landed. Side layouts keep their reading
 * order. A piece the layout leaves out comes last, so the shown ones keep an even stagger.
 */
function arrivalOrder(pieces: HTMLElement[], g: Geometry) {
  const shown = pieces.filter(isShown);
  const reach = (el: HTMLElement) => Math.hypot(centerOf(el).x - g.vw / 2, centerOf(el).y - g.vh / 2);
  const order = g.layout === 'side' ? shown : [...shown].sort((a, b) => reach(a) - reach(b));
  return [...order, ...pieces.filter(el => !shown.includes(el))];
}

/**
 * While the collage rests it opens out from the title's center, as if the camera eased in: each piece moves away by
 * the same share of its distance (g.drift). Scaling every distance from one point by the same share can only open the
 * gaps the layout keeps, between pieces and to the title, never close one.
 */
function restDrift(el: HTMLElement, g: Geometry) {
  const { x, y } = centerOf(el);
  return { x: (x - (g.band.left + g.band.right) / 2) * g.drift, y: (y - (g.band.top + g.band.bottom) / 2) * g.drift };
}

/** Offset and scale that set a piece down on its icon (or, for Henri, its widget) on the home screen. */
function homeTarget(el: HTMLElement, g: Geometry) {
  const id = el.dataset.id as IconId;
  const { cx, cy, s } = g.phone;
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const ox = el.offsetLeft + w / 2;
  const oy = el.offsetTop + h / 2;
  if (id === 'henri') {
    const tw = HOME_WIDGET.w;
    const th = 170 * HOME_WIDGET.scale;
    const tx = cx + (HOME_WIDGET.x + tw / 2 - PHONE.w / 2) * s;
    const ty = cy + (HOME_WIDGET.y + th / 2 - PHONE.h / 2) * s;
    return { x: tx - ox, y: ty - oy, scale: (tw * s) / w };
  }
  const slot = homeSlotOf(id);
  const tx = cx + (slot.x - PHONE.w / 2) * s;
  const ty = cy + (slot.y - PHONE.h / 2) * s;
  return { x: tx - ox, y: ty - oy, scale: (HOME_GRID.icon * s) / h };
}

/**
 * A piece's clip as it closes (k from 0 to 1) into its centered square,
 * rounded like an app icon. Written by hand: browsers shorten inset() strings
 * when the four sides match, which breaks string interpolation. The piece's
 * size is measured once per refresh, so a frame never waits on layout.
 */
function closingClip({ w, h }: { w: number; h: number }, k: number) {
  if (k <= 0) return '';
  const side = lerp(-OPEN, Math.max(0, (w - h) / 2), k).toFixed(2);
  const end = lerp(-OPEN, 0, k).toFixed(2);
  const radius = lerp(OPEN, h * ICON_RADIUS, k).toFixed(2);
  return `inset(${end}px ${side}px ${end}px ${side}px round ${radius}px)`;
}

/** The Mac's menu bar slides down over this stretch of m, as the window starts to become a desktop app. */
const MENU_BAR = { from: 1.1, to: 1.8 };
/**
 * A timed gesture has finished by this share of its range at the latest, so it rests before the next move. Scrolling
 * back, its rewind has finished by the same share of the rest before it.
 */
const GESTURE_LEAD = 0.85;

interface StageOptions {
  reducedMotion: boolean;
  /**
   * Runs fn outside the stage's gsap.context. Tweens that callbacks start (FLIPs, the done count) finish on their
   * own; recorded in the context, they would pile up with every pass.
   */
  untracked: (fn: () => void) => void;
}

export function buildStageTimeline(root: HTMLElement, { reducedMotion, untracked }: StageOptions) {
  const q = gsap.utils.selector(root);
  const one = (selector: string) => q(selector)[0] as HTMLElement;
  const all = (selector: string) => q(selector) as HTMLElement[];

  const viewport = one('[data-viewport]');
  const captions = one('[data-captions]');
  const screen = one('[data-screen]');
  const sky = one('[data-screen-sky]');
  const shell = one('[data-shell]');
  const piecesLayer = one('[data-pieces]');
  const pieces = all('[data-piece]');
  const titleText = one('[data-title-text]');
  const caption = one('[data-caption]');
  const labels = all('[data-surface-label]');
  const bodies = all('[data-surface-body]');
  const glow = one('[data-glow]');
  const menubar = one('[data-menubar]');
  const keycap = one('[data-keycap]');
  const ruler = one('[data-ruler]');
  const rulerSize = one('[data-ruler-size]');
  const rulerBp = one('[data-ruler-bp]');
  const ticks = all('[data-tick]');

  const device = one('[data-device]');
  const bezel = one('[data-bezel]');
  const win = one('[data-window]');
  const dot = one('[data-touch]');
  // The phone's own island is part of its chrome. The docked Island lies exactly over it, so the phone keeps its
  // island whenever the Island steps out (the menu, keyboard focus) and there is never a ghost of either.
  const phoneChrome = all('[data-bezel], [data-phone-chrome]');
  const urlParts = all('[data-url]');
  const home = one('[data-home]');
  const status = one('[data-status]');
  const todayItem = one('[data-today-icon]');
  const todayPress = one('[data-today-press]');
  const appLayer = one('[data-app]');
  const appInner = one('[data-app-inner]');
  const app = one('[data-today]');
  const flipTargets = Array.from(app.querySelectorAll<HTMLElement>('[data-flip]'));

  let g = measureStage(viewport, captions);
  const measurePieces = () => pieces.map(el => ({ w: el.offsetWidth, h: el.offsetHeight }));
  let pieceSizes = measurePieces();

  /* ---------- The device, as a function of m ---------- */
  const morph = { m: 0 };
  /** Under reduced motion each switch dips; the ruler and the menu bar, which belong to the surfaces, dip with the device. */
  const dip = { v: 1 };
  const lights = one('[data-lights]');
  const now = { cx: 0, cy: 0, s: 1, w: PHONE.w, h: PHONE.h, visW: 0, visH: 0 };
  const written = new Map<string, string>();
  const write = (el: HTMLElement, key: string, prop: string, value: string) => {
    if (written.get(key) === value) return;
    written.set(key, value);
    el.style.setProperty(prop, value);
  };
  let currentBp = '';
  let currentSurface = '';
  let stageActive = false;
  /** The Work sheet has slid up over the stage far enough to cover the Mac's menu bar. */
  let sheetOver = false;
  const dock = { v: 0 };

  const islandRect = () => {
    const top = now.cy - (now.h * now.s) / 2 + PHONE_ISLAND.top * now.s;
    return { x: now.cx - (PHONE_ISLAND.w * now.s) / 2, y: top, w: PHONE_ISLAND.w * now.s, h: PHONE_ISLAND.h * now.s };
  };

  // The page's Island docks into the phone's own island wherever that island is drawn big enough to press: 24px tall
  // for a mouse or trackpad (WCAG 2.5.8's minimum target), 30px for a finger. That is tablets and laptops; phones,
  // landscape phones and small landscape tablets keep it out. It flies in as the phone wakes, and holds there while
  // the phone's chrome fades (m to 0.08). Beside the phone (side layouts) it then flies back out, and a hold (the
  // menu, keyboard focus) flies it out and back. Where the captions sit between the top and the phone (stacked and
  // phone layouts) it has flown in before they arrive, and from then on it never crosses them: it fades with the
  // phone's chrome while the pill fades in at the top, and a hold hands it off the same way.
  // Beside a phone it doesn't dock into, it steps aside while the phone's own island shows, so there is only ever one
  // island; keyboard focus still brings it back. It also steps aside as the Mac's menu bar starts down, and comes
  // back once the Work sheet has covered the bar.
  const finger = window.matchMedia('(pointer: coarse)');
  /** The phone's own island is on screen from the device's arrival (a trigger under the captions) until m 0.08. */
  let phoneArrived = false;
  const syncIsland = () => {
    const pressable = PHONE_ISLAND.h * g.phone.s >= (finger.matches ? 30 : 24);
    const docks = pressable && !reducedMotion && stageActive;
    const crossing = g.layout !== 'side';
    const out = clamp01((morph.m - 0.08) / 0.1);
    if (docks && crossing && morph.m > 0) {
      // Scrubbed (src/lib/island.ts), from 1 down to 0.5: the lens leaves as the chrome starts to fade, and the phone's
      // own island, under it, fades with the rest. From 0.5 to 0, as the Island would fly out, the pill fades in.
      const lens = clamp01(morph.m / 0.02);
      dockIsland(dock.v * (morph.m < 0.08 ? 1 - lens / 2 : (1 - out) / 2), islandRect(), 'fade');
    } else {
      const amount = docks ? dock.v * (1 - out) : 0;
      dockIsland(amount, amount > 0 ? islandRect() : null, 'fly', crossing ? 'fade' : 'fly');
    }
    const menuBar = g.layout !== 'phone' && morph.m >= MENU_BAR.from && !sheetOver;
    const makeWay = g.layout === 'side' && !docks && phoneArrived && morph.m < 0.08;
    hideIsland(menuBar || makeWay);
  };

  // The app's layout switches as the frame crosses a breakpoint, and the switch plays only while someone watches it
  // happen: the layout a load, a rebuild or a refresh (a resize) lands on is simply there. The stage is placed once its
  // timeline has first rendered where the scroll is (gsap.delayedCall below, after ScrollTrigger's own first refresh).
  let placed = false;
  /** Inside ScrollTrigger's refresh, which renders the timeline back to its start and forward again: no switch at all. */
  let measuring = false;

  // A switch, played. Every block on screen in both layouts glides from where it was to where it is (a position-only
  // FLIP); the title also changes size. The tab bar and the sidebar wait just outside the window in the layout between
  // them (TodayApp.module.css), so they slide out and in at its edges. A block only one layout shows fades: out where it
  // was, under everything, and in once the blocks around it have made room.
  // The first rects are read before this frame writes anything, while layout is still clean, so a breakpoint switch
  // costs one layout rather than two. Each block is measured in the app's own px from the window's corner, so neither
  // the frame's own move in that frame nor the toolbar pushing the app down reads as a jump.
  // The header is a bare row whose parts sit centered in it, at a height each layout sets: its parts glide on their own,
  // so the date never bobs as the row centers it again. The heading's own parts (data-flip-in) ride with it.
  const parts = [
    ...flipTargets
      .flatMap(el => (el.tagName === 'HEADER' ? Array.from(el.children as HTMLCollectionOf<HTMLElement>) : [el]))
      .map(el => ({ el, within: null as HTMLElement | null, scales: false })),
    ...Array.from(app.querySelectorAll<HTMLElement>('[data-flip-in]')).map(el => ({
      el,
      within: el.parentElement,
      scales: el.hasAttribute('data-flip-scale'),
    })),
  ];
  const flipRects = () => {
    const box = win.getBoundingClientRect();
    const frame = app.getBoundingClientRect();
    const k = frame.width / app.offsetWidth || 1;
    // On screen: inside the app, not waiting at its edge
    const seen = (r: DOMRect) =>
      r.right > frame.left + 1 && r.left < frame.right - 1 && r.bottom > frame.top + 1 && r.top < frame.bottom - 1;
    return parts.map(({ el }) => {
      const r = el.getBoundingClientRect();
      const shown = r.width > 0 || r.height > 0;
      return {
        x: (r.left - box.left) / k,
        y: (r.top - box.top) / k,
        w: r.width / k,
        h: r.height / k,
        shown,
        seen: shown && seen(r),
        display: shown ? getComputedStyle(el).display : 'none',
      };
    });
  };
  /** Blocks fading out where they were: out of the new layout's flow until they're gone. */
  const leaving = new Set<HTMLElement>();
  /**
   * The glide and the growth a switch has running on each part. The next switch stops them outright: GSAP leaves a
   * tween it has stripped of every property, before its first frame, waiting forever.
   */
  const glides = new Map<HTMLElement, gsap.core.Tween>();
  const growth = new Map<HTMLElement, gsap.core.Tween[]>();
  /** A part at rest: no switch running on it, nothing left on its style. */
  const rest = (el: HTMLElement) =>
    untracked(() => {
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: 'display,position,left,top,width,height,margin,zIndex,opacity,transform' });
      leaving.delete(el);
      glides.delete(el);
      growth.delete(el);
    });
  // Each of a switch's tweens clears only what it set once it lands, so it never takes back what another still holds.
  const landed = (el: HTMLElement, props: string) => () => untracked(() => gsap.set(el, { clearProps: props }));
  /** A switch's glide, power3.out over this long: how much of its offset is left at any moment is known. */
  const GLIDE = 0.45;
  const grow = (el: HTMLElement, prop: 'width' | 'height', from: number, to: number) => {
    const tween = gsap.fromTo(
      el,
      { [prop]: from },
      { [prop]: to, duration: GLIDE, ease: 'power3.out', onComplete: landed(el, prop) }
    );
    growth.set(el, [...(growth.get(el) ?? []), tween]);
  };
  const play = (before: ReturnType<typeof flipRects>) => {
    // A card still growing from the last switch is read at its new layout's size.
    for (const [el, tweens] of growth) {
      tweens.forEach(tween => tween.kill());
      gsap.set(el, { clearProps: 'width,height' });
    }
    growth.clear();
    const cards = parts.filter(({ el }) => el.parentElement === app).map(({ el }) => el);
    const after = flipRects();
    const box = win.getBoundingClientRect();
    const k = app.getBoundingClientRect().width / app.offsetWidth || 1;
    /** How far each part's glide moves it, which carries the parts inside it. */
    const carried = new Map<HTMLElement, { x: number; y: number }>();
    /** Each block that glides: where it comes to rest, its size, and the offset it starts from. */
    const moving: { el: HTMLElement; x: number; y: number; w: number; h: number; dx: number; dy: number }[] = [];
    const arriving: number[] = [];
    /** Cards the new layout makes taller. */
    const taller: number[] = [];
    // Whether a card, drawn where it was at a new size, would reach over a block that stays on screen.
    const covers = (i: number, w: number, h: number) =>
      parts.some((part, j) => {
        const q = before[j];
        if (j === i || part.within || !q.seen || !after[j].shown) return false;
        const r = before[i];
        return r.x + w > q.x + 1 && q.x + q.w > r.x + 1 && r.y + h > q.y + 1 && q.y + q.h > r.y + 1;
      });
    parts.forEach(({ el, within, scales }, i) => {
      const a = before[i];
      const b = after[i];
      if (a.shown && b.shown) {
        // Both rects include a glide still under way, so the new one starts where the block is seen. Once it lands,
        // nothing is left on its style, so a part no glide is moving has no transform to read.
        const going = glides.get(el);
        const current = (prop: string, still: number) => (going ? Number(gsap.getProperty(el, prop)) : still);
        const by = (within && carried.get(within)) || { x: 0, y: 0 };
        const dx = a.x - b.x - by.x;
        const dy = a.y - b.y - by.y;
        // Drawn at its old size about its top-left corner, so its glyphs never jump as the layout resizes them
        const scale = scales && b.h ? (a.h / b.h) * current('scale', 1) : 1;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(scale - 1) < 0.004) return;
        carried.set(el, { x: dx, y: dy });
        const x0 = current('x', 0);
        const y0 = current('y', 0);
        const x = dx + x0;
        const y = dy + y0;
        if (!within) moving.push({ el, x: b.x - x0, y: b.y - y0, w: b.w, h: b.h, dx: x, dy: y });
        // A card the new layout makes wider grows into its room as the blocks beside it leave it, where it would
        // otherwise reach over one; one made narrower gives up its room at once. Its grid track is set by the layout.
        if (el.parentElement === app) {
          if (b.w > a.w + 2 && covers(i, b.w, Math.min(a.h, b.h))) grow(el, 'width', a.w, b.w);
          if (b.h > a.h + 2 && covers(i, Math.min(a.w, b.w), b.h)) taller.push(i);
        }
        going?.kill();
        glides.set(
          el,
          gsap.fromTo(el, scales ? { x, y, scale } : { x, y }, {
            x: 0,
            y: 0,
            ...(scales ? { scale: 1 } : {}),
            duration: GLIDE,
            ease: 'power3.out',
            onComplete: () => {
              glides.delete(el);
              landed(el, 'transform')();
            },
          })
        );
      } else if (b.shown && b.seen) {
        arriving.push(i);
      } else if (a.shown && a.seen) {
        // Gone from this layout: it fades where it was seen, held there out of the new layout's flow and under it.
        gsap.killTweensOf(el);
        glides.delete(el);
        gsap.set(el, {
          display: a.display,
          position: 'absolute',
          left: 0,
          top: 0,
          width: a.w,
          height: a.h,
          margin: 0,
          zIndex: -1,
          x: 0,
          y: 0,
        });
        // Its containing block is the app, or a part that glides (a transform makes one): measured, not assumed
        const origin = el.getBoundingClientRect();
        gsap.set(el, { left: a.x - (origin.left - box.left) / k, top: a.y - (origin.top - box.top) / k });
        leaving.add(el);
        // All but gone before anything arrives, so an old block and a new one never show through each other.
        gsap.to(el, { opacity: 0, duration: 0.15, ease: 'power3.out', onComplete: () => rest(el) });
      }
    });
    // A taller card grows the same way, where its row's height is held by another card: it may not move a thing.
    const places = () => cards.map(el => `${el.offsetLeft},${el.offsetTop},${el.offsetWidth},${el.offsetHeight}`);
    for (const i of taller) {
      const { el } = parts[i];
      const was = places();
      gsap.set(el, { height: before[i].h });
      const is = places();
      if (cards.some((other, j) => other !== el && is[j] !== was[j])) gsap.set(el, { clearProps: 'height' });
      else grow(el, 'height', before[i].h, after[i].h);
    }
    // New in this layout: a block arrives once the blocks gliding through its place have left it (the one it sits in
    // carries it), and never before the blocks that left have all but gone.
    const clear = (el: HTMLElement, r: (typeof after)[number]) => {
      let at = 0.1;
      for (let t = at; t < GLIDE; t += 1 / 60) {
        const share = Math.pow(1 - t / GLIDE, 3);
        const crosses = (m: (typeof moving)[number]) =>
          !m.el.contains(el) &&
          m.x + m.dx * share < r.x + r.w - 2 &&
          m.x + m.dx * share + m.w > r.x + 2 &&
          m.y + m.dy * share < r.y + r.h - 2 &&
          m.y + m.dy * share + m.h > r.y + 2;
        if (moving.some(crosses)) at = t + 1 / 60;
      }
      return Math.min(at, 0.3);
    };
    // It only fades, so it never shares a property with a glide a quicker switch might start on it.
    for (const i of arriving) {
      const { el } = parts[i];
      gsap.fromTo(
        el,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.45,
          delay: clear(el, after[i]),
          ease: 'power2.out',
          overwrite: true,
          onComplete: landed(el, 'opacity'),
        }
      );
    }
  };

  // Phones: the frame widens about the phone until it fills the screen at md, then keeps that scale and its left
  // edge and grows on past the right edge, the way the desktop window is shown cropped. Its top stays where the
  // phone's was, so the ruler above it holds still.
  const narrowFits = () => Math.min(BREAKPOINTS.md, g.frames.browser.w);
  const narrowAt = (w: number, h: number): Placement => {
    const F = g.frames;
    const md = narrowFits();
    const top = g.phone.cy - (F.phone.h * g.phone.s) / 2;
    const s = Math.min(g.desktop.s, (F.phone.h * g.phone.s) / F.browser.h);
    if (w > md) return { cx: g.phone.cx + ((w - md) * s) / 2, cy: top + (h * s) / 2, s };
    // Interpolate the size on screen, so the frame only ever grows as it widens.
    const fit = lerp(F.phone.w * g.phone.s, md * s, (w - F.phone.w) / (md - F.phone.w)) / w;
    return { cx: g.phone.cx, cy: top + (h * fit) / 2, s: fit };
  };

  /** The frame's place at w x h, t of the way from one surface to the next. */
  const placeAt = (first: boolean, t: number, w: number, h: number): Placement => {
    const F = g.frames;
    const narrow = g.layout === 'phone';
    if (narrow && first) return narrowAt(w, h);
    const [a, b] = first ? [F.phone, F.browser] : [F.browser, F.desktop];
    const pa = first ? g.phone : narrow ? narrowAt(F.browser.w, F.browser.h) : g.browser;
    const pb = first ? g.browser : g.desktop;
    // Interpolate the size on screen, so the frame only ever grows as it widens.
    return { cx: lerp(pa.cx, pb.cx, t), cy: lerp(pa.cy, pb.cy, t), s: lerp(a.w * pa.s, b.w * pb.s, t) / w };
  };

  /** Lays the device out at m. A breakpoint crossed while someone watches plays its switch; placing it doesn't. */
  const apply = (m: number, watched = true) => {
    const F = g.frames;
    const first = m <= 1;
    const t = first ? m : m - 1;
    const a = first ? F.phone : F.browser;
    const b = first ? F.browser : F.desktop;

    const w = Math.round(lerp(a.w, b.w, t));
    const h = Math.round(lerp(a.h, b.h, t));
    const { cx, cy, s: free } = placeAt(first, t, w, h);
    // The ruler measures the browser as it resizes, like a browser's responsive mode. It arrives once the Island
    // has lifted clear of the frame (syncIsland), and leaves as the window becomes a desktop app.
    const rulerOut = 1 - clamp01((m - 1.02) / 0.18);
    const rulerOpacity = clamp01((m - 0.18) / 0.05) * rulerOut;
    // Side layouts set no room aside for the ruler: as the frame turns into a browser, it keeps the ruler clear of
    // the Island (where short screens hide the ruler, it keeps its own top edge clear).
    const clear = g.layout === 'side' ? (2 * (cy - (g.vh <= 500 ? UNDER_ISLAND : 100))) / h : free;
    const s = Math.min(free, lerp(free, clear, clamp01((m - 0.1) / 0.1) * rulerOut));
    const visW = w * s;
    const visH = h * s;
    const bp = w < BREAKPOINTS.md ? 'sm' : w < BREAKPOINTS.lg ? 'md' : 'lg';
    const surface = m < 0.04 ? 'phone' : m < 1.45 ? 'web' : 'desktop';
    const switching = !measuring && (bp !== currentBp || surface !== currentSurface);
    const live = switching && watched && placed && currentBp !== '' && !reducedMotion;
    // A block still fading out from the last switch is let go first, so it's read where its layout puts it.
    if (live) leaving.forEach(rest);
    const before = live ? flipRects() : null;
    // All of the phone-to-browser chrome is done by m = 0.2, before the first breakpoint rest: the phone's bezel,
    // status bar and island fade (to 0.08) as the browser's edge and shadow come in, then the toolbar grows into
    // the status bar's room (0.04 to 0.18), while the app holds still under them (TodayApp.module.css).
    const chrome = clamp01(m / 0.08);
    const r = first ? lerp(a.r, b.r, easeOut(clamp01(m / 0.2))) : lerp(a.r, b.r, t);
    const bar = first
      ? TOOLBAR.browser * smooth(clamp01((m - 0.04) / 0.14))
      : lerp(TOOLBAR.browser, TOOLBAR.desktop, t);
    Object.assign(now, { cx, cy, s, w, h, visW, visH });

    write(device, 'd.w', 'width', `${w}px`);
    write(device, 'd.h', 'height', `${h}px`);
    write(
      device,
      'd.t',
      'transform',
      `translate(${(cx - w / 2).toFixed(2)}px, ${(cy - h / 2).toFixed(2)}px) scale(${s.toFixed(5)})`
    );
    write(bezel, 'b.r', '--r', `${r.toFixed(2)}px`);
    write(win, 'w.r', '--r', `${r.toFixed(2)}px`);
    // On the window, so the app inside reads them too: the toolbar's height, and how far the browser's chrome is in.
    write(win, 't.h', '--toolbar', `${bar.toFixed(2)}px`);
    write(win, 'w.c', '--chrome', chrome.toFixed(3));

    const phoneOpacity = String(1 - chrome);
    phoneChrome.forEach((el, i) => write(el, `pc${i}`, 'opacity', phoneOpacity));
    const urlOpacity = String(first ? clamp01((m - 0.12) / 0.08) : 1 - clamp01(t / 0.35));
    urlParts.forEach((el, i) => write(el, `url${i}`, 'opacity', urlOpacity));
    // The traffic lights come in once the growing toolbar can hold them, rather than as slivers cut by its edges.
    write(lights, 'lights', 'opacity', clamp01((bar - 10) / 12).toFixed(3));

    write(ruler, 'r.w', 'width', `${visW.toFixed(1)}px`);
    write(
      ruler,
      'r.t',
      'transform',
      `translate(${(cx - visW / 2).toFixed(1)}px, ${(cy - visH / 2 - 38).toFixed(1)}px)`
    );
    write(ruler, 'r.o', 'opacity', (rulerOpacity * dip.v).toFixed(3));
    // The size sits over the middle of what's on screen of the ruler: on phones the frame runs past the right edge.
    const rulerLeft = cx - visW / 2;
    const chipX = (Math.max(0, rulerLeft) + Math.min(g.vw, rulerLeft + visW)) / 2 - rulerLeft;
    write(ruler, 'r.chip', '--chip-x', `${chipX.toFixed(1)}px`);
    const size = `${w} × ${Math.round(h - bar)}`;
    if (written.get('r.size') !== size) {
      written.set('r.size', size);
      rulerSize.textContent = size;
    }
    // Each breakpoint is marked where the frame's edges will be: about its center, or, on phones once the frame
    // grows only to the right, out from its left edge.
    const fromLeft = g.layout === 'phone' && (!first || w > narrowFits());
    ticks.forEach((tick, i) => {
      const at = Number(tick.dataset.tick) * s;
      const left = tick.dataset.side === 'l';
      const x = fromLeft ? (left ? 0 : at) : visW / 2 + (left ? -at : at) / 2;
      write(tick, `tick${i}`, 'transform', `translateX(${x.toFixed(1)}px)`);
    });

    write(glow, 'glow', 'transform', `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`);

    // The Mac's menu bar slides down as the window starts to become a desktop app.
    const p = g.layout === 'phone' ? 0 : clamp01((m - MENU_BAR.from) / (MENU_BAR.to - MENU_BAR.from));
    write(menubar, 'mb.o', 'opacity', (p * dip.v).toFixed(3));
    write(menubar, 'mb.t', 'transform', `translateY(${(-30 * (1 - p)).toFixed(2)}px)`);

    if (switching) {
      app.dataset.bp = bp;
      app.dataset.surface = surface;
      device.dataset.surface = surface;
      app.toggleAttribute('data-crop', g.layout === 'phone' && surface === 'desktop');
      if (before) untracked(() => play(before));
      // Placed rather than watched: every part lands at rest in its layout.
      else parts.forEach(({ el }) => rest(el));
      if (bp !== currentBp) {
        rulerBp.textContent = bp;
        if (live) untracked(() => gsap.fromTo(rulerBp, { opacity: 0.3 }, { opacity: 1, duration: 0.12 }));
      }
      currentBp = bp;
      currentSurface = surface;
    }
    syncIsland();
  };

  /* ---------- The page closes into a phone screen ---------- */
  const clip = { p: 0 };
  const phoneScreen = () => {
    const { cx, cy, s } = g.phone;
    const w = PHONE.w * s;
    const h = PHONE.h * s;
    return { x: cx - w / 2, y: cy - h / 2, w, h, r: PHONE.r * s, s };
  };

  const shellShadow = () => {
    const s = g.phone.s;
    return [
      `inset 0 0 0 ${(1.5 * s).toFixed(2)}px rgb(255 255 255 / 0.14)`,
      `inset 0 0 0 ${(4.5 * s).toFixed(2)}px #05060f`,
      `0 ${(70 * s).toFixed(1)}px ${(120 * s).toFixed(1)}px ${(-50 * s).toFixed(1)}px rgb(30 40 80 / 0.45)`,
      `0 ${(24 * s).toFixed(1)}px ${(48 * s).toFixed(1)}px ${(-24 * s).toFixed(1)}px rgb(30 40 80 / 0.35)`,
    ].join(', ');
  };

  const renderClip = () => {
    const p = clip.p;
    const r = phoneScreen();
    const left = r.x * p;
    const top = r.y * p;
    const right = (g.vw - r.x - r.w) * p;
    const bottom = (g.full - r.y - r.h) * p;
    const radius = r.r * Math.min(1, p * 1.3);
    screen.style.clipPath = `inset(${top.toFixed(2)}px ${right.toFixed(2)}px ${bottom.toFixed(2)}px ${left.toFixed(2)}px round ${radius.toFixed(2)}px)`;
    const w = g.vw - left - right;
    const h = g.full - top - bottom;
    // Both boxes move by transform rather than left/top, so the collapse never shifts layout.
    // The home screen's sky draws on the visible rect, so it matches the phone's exactly when p = 1.
    sky.style.transform = `translate(${left.toFixed(2)}px, ${top.toFixed(2)}px)`;
    sky.style.width = `${w}px`;
    sky.style.height = `${h}px`;
    // The phone's body grows in from beyond the edges, as if a camera pulls back from a phone held close.
    const T = PHONE.bezel * r.s * lerp(g.vw / r.w, 1, p);
    shell.style.transform = `translate(${(left - T).toFixed(2)}px, ${(top - T).toFixed(2)}px)`;
    shell.style.width = `${w + 2 * T}px`;
    shell.style.height = `${h + 2 * T}px`;
    shell.style.borderRadius = `${radius + T}px`;
  };

  /* ---------- The one scrubbed timeline ---------- */
  // The pieces and the device get their own layers (data-moving) only while the scroll moves. Chrome draws a promoted
  // layer at the scale it has then and keeps it, so one kept at rest stays soft on 1x screens once its scale changes.
  let idle = 0;
  const moving = () => {
    if (!viewport.hasAttribute('data-moving')) viewport.setAttribute('data-moving', '');
    window.clearTimeout(idle);
    idle = window.setTimeout(() => viewport.removeAttribute('data-moving'), 180);
  };
  const tl = gsap.timeline({
    defaults: { ease: 'none', duration: 1 },
    scrollTrigger: {
      trigger: root,
      start: 'top top',
      end: () => `+=${STAGE_UNITS * unitPx()}`,
      scrub: true,
      invalidateOnRefresh: true,
      onToggle: self => {
        stageActive = self.isActive;
        syncIsland();
      },
      onUpdate: moving,
    },
  });

  // The menu bar stays on screen after the stage ends, until the Work sheet sliding over it has covered it.
  // Selectors resolve inside the stage here, so Work is found by id.
  const work = document.getElementById('work');
  const coverBar = (over: boolean) => {
    if (over === sheetOver) return;
    sheetOver = over;
    syncIsland();
  };
  if (work) {
    ScrollTrigger.create({
      trigger: work,
      // A jump to Work lands with its top exactly at the top: that already counts as covered.
      start: 'top 1px',
      onEnter: () => coverBar(true),
      onLeaveBack: () => coverBar(false),
      onRefresh: self => coverBar(self.scroll() >= self.start),
    });
  }

  apply(0);
  renderClip();
  shell.style.boxShadow = shellShadow();

  // The swipe's touch point, measured on the phone layout, in the app's own pixels.
  const t1 = one('[data-task="t1"]');
  const swipePoint = { x: 0, y: 0 };
  const measureSwipe = () => {
    if (app.dataset.bp !== 'sm') return;
    let x = 0;
    let y = 0;
    for (let el: HTMLElement | null = t1; el && el !== app; el = el.offsetParent as HTMLElement | null) {
      x += el.offsetLeft;
      y += el.offsetTop;
    }
    swipePoint.x = x + t1.offsetWidth * 0.6;
    swipePoint.y = y + t1.offsetHeight / 2;
  };
  measureSwipe();

  // Starting states. Staggered tweens only pre-render their first target, so
  // anything that staggers starts from an explicit set().
  gsap.set(titleText, { opacity: 0, y: reducedMotion ? 0 : 10 });
  gsap.set(caption, { opacity: 0, y: reducedMotion ? 0 : 8 });
  gsap.set(labels, { opacity: 0, y: reducedMotion ? 0 : 14 });
  gsap.set(bodies, { opacity: 0, y: reducedMotion ? 0 : 12 });
  gsap.set(todayItem, { opacity: 0, scale: reducedMotion ? 1 : 0.92 });
  gsap.set(dot, { opacity: 0 });
  gsap.set(appLayer, { opacity: 0, clipPath: reducedMotion ? FULL_CLIP : TODAY_CLIP });
  gsap.set(appInner, { scale: reducedMotion ? 1 : 0.42 });
  gsap.set('[data-palette]', { xPercent: -50, opacity: 0, y: -10, scale: 0.97 });
  gsap.set(keycap, { autoAlpha: 0 });
  gsap.set(shell, { autoAlpha: 0 });

  /* ---------- Title and caption, on paper ---------- */
  tl.to(titleText, { opacity: 1, y: 0, duration: BEAT.title[1] - BEAT.title[0], ease: 'power2.out' }, BEAT.title[0]);
  tl.to(
    caption,
    { opacity: 1, y: 0, duration: BEAT.caption[1] - BEAT.caption[0], ease: 'power2.out' },
    BEAT.caption[0]
  );

  /* ---------- The work flies in, then rests ---------- */
  // Each piece arrives at its turn in arrivalOrder(); under reduced motion it fades in where it rests. The pieces move
  // by 2D transforms (force3D: false), so one that stops mid-move has no layer of its own and is drawn sharp; only the
  // scroll's data-moving promotes them.
  const flights = pieces.map(el => {
    if (reducedMotion) {
      gsap.set(el, { opacity: 0 });
      tl.to(el, { opacity: 1, duration: 0.3 }, 0);
    } else {
      tl.fromTo(
        el,
        { x: () => edgeOffset(el, g).x, y: () => edgeOffset(el, g).y, scale: FLY_SCALE },
        { x: 0, y: 0, scale: 1, duration: BEAT.flyDuration, ease: 'power3.out', force3D: false },
        0
      );
    }
    return tl.recent() as gsap.core.Tween;
  });
  // The order follows the layout, so a refresh that changes the layout times the flights again.
  const timeFlights = () => {
    const order = arrivalOrder(pieces, g);
    flights.forEach((flight, i) => {
      flight.startTime(BEAT.flyIn + order.indexOf(pieces[i]) * BEAT.flyStagger + (reducedMotion ? 0.2 : 0));
    });
  };
  timeFlights();
  // Once every piece has landed, the collage opens out from the title with the scroll, all of it together.
  if (!reducedMotion) {
    pieces.forEach(el => {
      tl.to(
        el,
        {
          x: () => restDrift(el, g).x,
          y: () => restDrift(el, g).y,
          duration: BEAT.collage[1] - BEAT.collage[0],
          force3D: false,
        },
        BEAT.collage[0]
      );
    });
  }

  /* ---------- The page becomes the phone ---------- */
  const [collapseStart, collapseEnd] = BEAT.collapse;
  tl.to([titleText, caption], { opacity: 0, duration: 0.18, ease: 'power1.in' }, collapseStart);
  // How far each piece has closed into its icon (k, 0 to 1). A refresh reverts tl, which writes k = 0, then renders it
  // again without callbacks, so onRefresh writes the clips again from here.
  const closings: { k: number }[] = [];
  const writeClip = (i: number) => {
    pieces[i].style.clipPath = closingClip(pieceSizes[i], closings[i].k);
  };

  if (reducedMotion) {
    // A dip, like the device switches: the collage clears before the phone fades in, so no text shows through another.
    tl.to([screen, piecesLayer], { opacity: 0, duration: 0.2 }, 2.5);
    tl.fromTo(device, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 2.7);
  } else {
    tl.set(shell, { autoAlpha: 1 }, collapseStart);
    tl.to(
      clip,
      { p: 1, duration: collapseEnd - collapseStart, ease: 'power2.inOut', onUpdate: renderClip },
      collapseStart
    );
    tl.fromTo(sky, { opacity: 0 }, { opacity: 1, duration: BEAT.skyWake[1] - BEAT.skyWake[0] }, BEAT.skyWake[0]);

    pieces.forEach((el, i) => {
      const start = BEAT.converge + i * BEAT.convergeStagger;
      const d = BEAT.convergeDuration;
      tl.to(
        el,
        {
          x: () => homeTarget(el, g).x,
          y: () => homeTarget(el, g).y,
          scale: () => homeTarget(el, g).scale,
          duration: d,
          ease: 'power2.inOut',
          force3D: false,
        },
        start
      );
      // Over the last part of the trip the card clears to a plain tile in its icon's color, closes into a squircle and
      // becomes its own icon, landing pixel for pixel on the icon underneath. Henri lands as its widget. The card's
      // content is gone before the icon arrives, so the two pictures never show through each other.
      const icon = el.querySelector<HTMLElement>('[data-piece-icon]');
      const card = icon?.previousElementSibling;
      if (icon && card) {
        const clears = { duration: d * 0.14, ease: 'power1.in' };
        const content = Array.from(card.children);
        if (content.length) tl.to(content, { opacity: 0, ...clears }, start + d * 0.56);
        // The tile is the card's ::after (Stage.module.css), which rests at 0 in CSS.
        tl.fromTo(card, { '--plain': 0 }, { '--plain': 1, ...clears }, start + d * 0.56);
        closings[i] = { k: 0 };
        tl.to(
          closings[i],
          { k: 1, duration: d * 0.4, ease: 'power2.inOut', onUpdate: () => writeClip(i) },
          start + d * 0.6
        );
        tl.to(icon, { opacity: 1, duration: d * 0.25 }, start + d * 0.7);
      }
    });

    tl.fromTo(device, { opacity: 0 }, { opacity: 1, duration: BEAT.deviceIn[1] - BEAT.deviceIn[0] }, BEAT.deviceIn[0]);
    tl.set(shell, { autoAlpha: 0 }, BEAT.piecesOut[0]);
    tl.to(pieces, { opacity: 0, duration: BEAT.piecesOut[1] - BEAT.piecesOut[0] }, BEAT.piecesOut[0]);
    tl.to(
      dock,
      { v: 1, duration: BEAT.dock[1] - BEAT.dock[0], ease: 'power2.inOut', onUpdate: syncIsland },
      BEAT.dock[0]
    );
  }
  // The page is behind the phone from here. It fades rather than hides, so its heading and caption stay in the
  // accessibility tree, and scrolling back restores it from the same one property.
  tl.set(screen, { opacity: 0, pointerEvents: 'none' }, BEAT.piecesOut[1]);
  tl.fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 0.45 }, 2.85);

  /* ---------- The phone wakes ---------- */
  // The surfaces not yet shown stay readable: 3:1 for the large labels beside the device, 4.5:1 for the
  // smaller ones above it. A function, so a refresh that changes the layout reads it again.
  const dim = () => (g.layout === 'side' ? 0.5 : 0.62);
  tl.to(
    todayItem,
    { opacity: 1, scale: 1, duration: BEAT.todayIn[1] - BEAT.todayIn[0], ease: 'power2.out' },
    BEAT.todayIn[0]
  );
  tl.to(labels, { opacity: dim, y: 0, duration: 0.08, stagger: 0.015 }, BEAT.lede[0]);
  tl.to(bodies[0], { opacity: 1, y: 0, duration: 0.08 }, BEAT.lede[0] + 0.02);

  /* ---------- The labels follow the device ---------- */
  // The demo's introduction stays while the device changes; the label of the surface it's on comes up.
  const activate = (index: number, beat: number) => {
    labels.forEach((label, i) => tl.to(label, { opacity: i === index ? 1 : dim, duration: 0.1 }, beat));
  };
  activate(0, BEAT.phones);

  // The Island follows the device too (syncIsland). The device arrives on a fade of its own, which calls no one, so
  // a trigger marks its arrival. The phone counts as there only strictly inside the trigger's range, as the trigger
  // counts itself active: at its start the phone is still unseen, and that is where the way back up toggles it.
  const arrival = Math.min(...tl.getTweensOf(device).map(tween => tween.startTime()));
  const markArrival = (self: ScrollTrigger) => {
    const y = self.scroll();
    phoneArrived = y > self.start && y < self.end;
    syncIsland();
  };
  ScrollTrigger.create({
    start: () => root.offsetTop + at(arrival),
    end: () => root.offsetTop + at(STAGE_UNITS),
    onToggle: markArrival,
    onRefresh: markArrival,
  });

  /* ---------- Phone, browser, desktop ---------- */
  const mFor = (w: number) => (w - g.frames.phone.w) / (g.frames.browser.w - g.frames.phone.w);
  const onMorph = () => apply(morph.m);
  if (reducedMotion) {
    // Each switch happens under its own caption, behind a short dip that the ruler and the menu bar share.
    const swap = (m: number | (() => number), beat: number) => {
      tl.to(device, { opacity: 0, duration: 0.03 }, beat - 0.03);
      tl.to(dip, { v: 0, duration: 0.03, onUpdate: onMorph }, beat - 0.03);
      tl.to(morph, { m, duration: 0.001, onUpdate: onMorph }, beat);
      tl.to(device, { opacity: 1, duration: 0.03 }, beat);
      tl.to(dip, { v: 1, duration: 0.03, onUpdate: onMorph }, beat);
    };
    // Phones show the browser at md, where it fits their screen: the 900 and 1000 rests only read as it widens.
    swap(() => (g.layout === 'phone' ? mFor(BREAKPOINTS.md) : 1), BEAT.browsers);
    swap(2, BEAT.desktops);
  } else {
    // Rest on each breakpoint: 600 (md), then 900 (lg), then the full browser. On phones the frame runs past the
    // screen's right edge from md on; a browser frame narrower than lg simply stops at its own width.
    tl.to(morph, { m: () => mFor(BREAKPOINTS.md), duration: 0.22, ease: 'power2.inOut', onUpdate: onMorph }, 4.3);
    tl.to(
      morph,
      { m: () => Math.min(1, mFor(BREAKPOINTS.lg)), duration: 0.2, ease: 'power2.inOut', onUpdate: onMorph },
      4.64
    );
    tl.to(morph, { m: 1, duration: 0.24, ease: 'power2.inOut', onUpdate: onMorph }, 4.96);
    tl.to(
      morph,
      { m: 2, duration: BEAT.desktop[1] - BEAT.desktop[0], ease: 'power2.inOut', onUpdate: onMorph },
      BEAT.desktop[0]
    );
  }
  activate(1, BEAT.browsers);
  activate(2, BEAT.desktops);

  // Pad to the full length so 1 unit of the timeline is always 1 unit of scroll.
  tl.set({}, {}, STAGE_UNITS);

  /* ---------- Timed gestures ---------- */
  let doneBy = { swipe: false, palette: false };
  /** Gestures a load or a rebuild landed in, before their mark: each plays on once the stage is placed. */
  const waiting: { trigger: ScrollTrigger; timeline: gsap.core.Timeline }[] = [];
  const syncDone = (animate: boolean) => {
    const done = START_DONE + (doneBy.swipe ? 1 : 0) + (doneBy.palette ? 1 : 0);
    if (Number(app.dataset.done ?? START_DONE) !== done) untracked(() => setDone(app, done, animate && !reducedMotion));
  };

  type GestureOptions = {
    /** Where the scrubbed move before the gesture ends. Scrolling back, its rewind has finished before then. */
    floor: number;
    /** An opacity-only crossfade still plays under reduced motion; any other gesture shows its result. */
    crossfade?: boolean;
    /**
     * When the gesture starts to put away what it showed (the palette, as it fades). Scrolled back between here and
     * shut, it finishes putting it away rather than rewinding, which would show it again.
     */
    close?: number;
    /**
     * When the gesture has put away all it showed on the way (the palette, closed again). From there back to its
     * start nothing on screen differs, so scrolling back only what follows rewinds, and then it cuts to its start.
     */
    shut?: number;
    /**
     * When its result commits (the tap lands, the swipe passes its threshold, Return). A load or a rebuild that lands
     * past it shows the result; one that lands before it plays the gesture on from where the scroll has it.
     */
    mark: number;
  };

  const gesture = (timeline: gsap.core.Timeline, from: number, to: number, options: GestureOptions) => {
    const { floor, crossfade = false, close = 0, shut = 0, mark } = options;
    // Scrolled back while it closes: it finishes closing, forwards and quickly, and then cuts to its start.
    let closeBack = false;
    const closing = () => shut > 0 && timeline.time() > close && timeline.time() < shut;
    // Seeks without playing, and forwards, so a seek is never taken for the rewind below.
    const cut = (progress: number) => {
      closeBack = false;
      return timeline.pause().timeScale(1).progress(progress);
    };
    /** Where the scroll has the gesture: it has finished by GESTURE_LEAD of its range. */
    const due = (progress: number) => Math.min(1, progress / GESTURE_LEAD) * timeline.duration();
    ScrollTrigger.create({
      start: () => root.offsetTop + at(from),
      end: () => root.offsetTop + at(to),
      onEnter: self => {
        closeBack = false;
        if ((reducedMotion && !crossfade) || (!placed && due(self.progress) >= mark)) cut(1);
        else if (placed) timeline.timeScale(1).play();
        else {
          // Held where the scroll has it until the stage is placed, so it plays on from the first frame anyone sees
          // rather than from the page's build, however long a slow load takes to draw that frame.
          cut(Math.min(1, self.progress / GESTURE_LEAD));
          waiting.push({ trigger: self, timeline });
        }
      },
      // Human speed, unless the scroll is quicker: then the gesture keeps pace with it, playing faster rather than
      // falling behind and being cut short. Either way it has finished before its range ends.
      onUpdate: self => {
        if (self.direction < 0 || timeline.reversed()) return;
        const time = due(self.progress);
        if (timeline.time() < time) timeline.time(time);
      },
      onLeave: () => cut(1),
      onLeaveBack: self => {
        // A jump back cuts; an ordinary scroll back rewinds quickly rather than replaying at human speed. One that is
        // already closing finishes closing instead: rewinding it would open it again.
        if (reducedMotion || self.scroll() < self.start - unitPx() * 0.5) cut(0);
        else if (closing()) {
          closeBack = true;
          timeline.timeScale(3).play();
        } else timeline.timeScale(3).reverse();
      },
      onRefresh: self => {
        const y = self.scroll();
        if (y >= self.end) cut(1);
        else if (y < self.start) cut(0);
      },
    });
    // Scrolling back through the rest before the gesture, the rewind keeps pace the same way, so the move before it
    // never starts under it. Scrolling back, ScrollTrigger can update this before the trigger above has started the
    // rewind, so it holds the gesture back whether or not the rewind is running yet.
    ScrollTrigger.create({
      start: () => root.offsetTop + at(floor),
      end: () => root.offsetTop + at(from),
      onUpdate: self => {
        // A gesture that is closing is left to close: holding it back would open it again.
        if (reducedMotion || self.direction > 0 || closing()) return;
        const bottom = timeline.time() > shut ? shut : 0;
        const lead = clamp01((self.progress - (1 - GESTURE_LEAD)) / GESTURE_LEAD);
        const allowed = lerp(bottom, timeline.duration(), lead);
        if (timeline.time() <= allowed) return;
        if (lead > 0) timeline.time(allowed);
        else cut(0);
      },
      onLeaveBack: () => cut(0),
    });
    if (shut) {
      timeline.call(
        () => {
          if ((timeline.reversed() || closeBack) && !timeline.paused()) cut(0);
        },
        [],
        shut
      );
    }
  };

  // A tap on Today; the app opens out of its icon.
  /** The finger lifts and the app starts to open out of its icon: the tap has landed. */
  const TAP_LANDS = 0.2;
  const tapOpen = gsap.timeline({ paused: true });
  if (reducedMotion) {
    tapOpen
      .to(appLayer, { opacity: 1, duration: 0.25 }, 0)
      .to(home, { opacity: 0, duration: 0.25 }, 0)
      .to(status, { color: '#15161a', duration: 0.15 }, 0.1);
  } else {
    tapOpen
      .set(dot, { x: TODAY.x, y: TODAY.y }, 0)
      .fromTo(dot, { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.12, ease: 'power2.out' }, 0)
      .to(todayPress, { scale: 0.9, filter: 'brightness(0.72)', duration: 0.12, ease: 'power2.out' }, 0)
      .to(dot, { opacity: 0, scale: 1.12, duration: 0.14, ease: 'power2.in' }, 0.16)
      .to(todayPress, { scale: 1, filter: 'brightness(1)', duration: 0.2, ease: 'power2.out' }, 0.16)
      .to(appLayer, { opacity: 1, duration: 0.05 }, TAP_LANDS)
      .to(appLayer, { clipPath: FULL_CLIP, duration: 0.46, ease: 'power3.inOut' }, TAP_LANDS)
      .to(appInner, { scale: 1, duration: 0.46, ease: 'power3.inOut' }, TAP_LANDS)
      .to(home, { scale: 1.12, opacity: 0, duration: 0.36, ease: 'power2.in' }, TAP_LANDS)
      .to(status, { color: '#15161a', duration: 0.12 }, 0.44);
  }
  gesture(tapOpen, BEAT.tap, BEAT.swipe, { floor: BEAT.home[0], crossfade: true, mark: reducedMotion ? 0 : TAP_LANDS });

  // A swipe on the first task reveals the leading action, and the task is done.
  const row = t1.querySelector<HTMLElement>('[data-row-content]')!;
  const action = t1.querySelector<HTMLElement>('[data-row-action]')!;
  const actionIcon = t1.querySelector<HTMLElement>('[data-row-action-icon]')!;
  const complete = (task: HTMLElement, timeline: gsap.core.Timeline, beat: number) => {
    const check = task.querySelector<HTMLElement>('[data-check]')!;
    timeline
      // From clear azure, not clear black, so the check fills with azure alone rather than passing through grey.
      .fromTo(
        check,
        { backgroundColor: 'rgb(47 123 246 / 0)' },
        { backgroundColor: '#2f7bf6', boxShadow: 'inset 0 0 0 1.5px #2f7bf6', duration: 0.12 },
        beat
      )
      .to(check.querySelector('svg'), { opacity: 1, duration: 0.1 }, beat + 0.04)
      .to(task.querySelector('[data-strike]'), { scaleX: 1, duration: 0.2, ease: 'power1.inOut' }, beat + 0.06)
      .to(task.querySelector('[data-task-title]'), { opacity: 0.42, duration: 0.16 }, beat + 0.12);
  };
  /** The row passes the point past which the swipe completes: the action answers, where a phone would tap its haptic. */
  const SWIPE_THRESHOLD = 0.36;
  const SWIPE_DONE = reducedMotion ? 0.01 : 0.86;
  const swipe = gsap.timeline({
    paused: true,
    onUpdate: () => {
      doneBy.swipe = swipe.time() >= SWIPE_DONE;
      syncDone(swipe.isActive());
    },
  });
  if (!reducedMotion) {
    // The dot is the tap's until the swipe plays: built later, these mustn't draw their start over a tap in progress.
    swipe
      .set(dot, { x: () => swipePoint.x, y: () => swipePoint.y, immediateRender: false }, 0)
      .fromTo(
        dot,
        { opacity: 0, scale: 1.15 },
        { opacity: 1, scale: 1, duration: 0.12, ease: 'power2.out', immediateRender: false },
        0
      )
      .set(action, { opacity: 1 }, 0.1)
      .to(row, { x: SLIDE, duration: 0.38, ease: 'power2.inOut' }, 0.12)
      .to(dot, { x: () => swipePoint.x + SLIDE, duration: 0.38, ease: 'power2.inOut' }, 0.12)
      .to(actionIcon, { scale: 1.18, duration: 0.11, ease: 'power2.out' }, SWIPE_THRESHOLD)
      .to(actionIcon, { scale: 1, duration: 0.15, ease: 'power2.inOut' }, 0.47)
      .to(dot, { opacity: 0, scale: 1.1, duration: 0.15, ease: 'power2.in' }, 0.52)
      // The row settles back without crossing its rest, as on iOS, so the check is never clipped as it fills.
      .to(row, { x: 0, duration: 0.32, ease: 'power3.out' }, 0.58)
      .set(action, { opacity: 0 }, 0.9);
  }
  complete(t1, swipe, reducedMotion ? 0.01 : 0.78);
  swipe.set({}, {}, reducedMotion ? 0.3 : 1.2);
  gesture(swipe, BEAT.swipe, BEAT.widen[0], { floor: BEAT.tap, mark: SWIPE_THRESHOLD });

  // The command palette types a command and completes the selected task.
  const paletteEl = one('[data-palette]');
  const field = paletteEl.firstElementChild as HTMLElement;
  const scrim = one('[data-scrim]');
  const results = one('[data-results]');
  const mainResult = one('[data-result-main]');
  const typed = one('[data-typed]');
  // Each result's copy of the query: the part typed so far, which it marks, and the rest.
  const matches = all('[data-match]').map(el => [el.firstElementChild!, el.lastElementChild!] as const);
  const t2 = one('[data-task="t2"]');
  const typing = { n: 0 };
  const keycapAt = () => {
    const left = Math.max(0, now.cx - now.visW / 2);
    const right = Math.min(g.vw, now.cx + now.visW / 2);
    const below = now.cy + now.visH / 2 + 18;
    return { x: (left + right) / 2, y: below, room: below + 30 <= g.vh - 8 };
  };
  /** Return, once the finished query and its result have been on screen long enough to read. */
  const PALETTE_RETURN = 1.6;
  /** The palette starts to close: from here, a rewind would open it again. */
  const PALETTE_CLOSE = 1.76;
  /** The palette and its scrim have closed, and the task completes. */
  const PALETTE_SHUT = 1.98;
  /** The task's check is half full: the count turns over. */
  const PALETTE_DONE = 2.04;
  const palette = gsap.timeline({
    paused: true,
    onUpdate: () => {
      doneBy.palette = palette.time() >= PALETTE_DONE;
      syncDone(palette.isActive());
    },
  });
  palette
    .set(keycap, { x: () => keycapAt().x, y: () => keycapAt().y }, 0)
    .to(keycap, { autoAlpha: () => (keycapAt().room && !reducedMotion ? 1 : 0), duration: 0.15, ease: 'power2.out' }, 0)
    .to(keycap, { scale: 0.94, duration: 0.07, ease: 'power2.out' }, 0.2)
    .to(keycap, { scale: 1, duration: 0.1, ease: 'power2.out' }, 0.27)
    .to(scrim, { opacity: 1, duration: 0.2 }, 0.26)
    .to(paletteEl, { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: 'power3.out' }, 0.26)
    .to(keycap, { autoAlpha: 0, duration: 0.2 }, 0.55)
    .to(
      typing,
      {
        n: QUERY.length,
        duration: QUERY.length * 0.11,
        ease: 'none',
        onUpdate: () => {
          const text = QUERY.slice(0, Math.floor(typing.n + 0.001));
          typed.textContent = text;
          for (const [hit, rest] of matches) {
            hit.textContent = text;
            rest.textContent = QUERY.slice(text.length);
          }
        },
      },
      0.5
    )
    // It opens as its field. Results arrive with the first character, and the palette grows to hold them.
    .fromTo(
      paletteEl,
      { height: () => field.offsetHeight },
      { height: 'auto', duration: 0.24, ease: 'power3.out' },
      0.61
    )
    .to(results, { opacity: 1, duration: 0.16 }, 0.61)
    .to(mainResult, { backgroundColor: '#d3e3ff', duration: 0.06 }, PALETTE_RETURN)
    .to(mainResult, { backgroundColor: '#e7f0ff', duration: 0.06 }, PALETTE_RETURN + 0.06)
    .to(paletteEl, { opacity: 0, y: -6, scale: 0.98, duration: 0.18, ease: 'power2.in' }, PALETTE_CLOSE)
    .to(scrim, { opacity: 0, duration: 0.2 }, PALETTE_CLOSE + 0.02);
  complete(t2, palette, PALETTE_SHUT);
  palette.to(one('[data-detail-title]'), { color: 'rgb(18 20 43 / 0.56)', duration: 0.2 }, 2.1);
  gesture(palette, BEAT.palette, BEAT.end, {
    floor: BEAT.desktop[1],
    close: PALETTE_CLOSE,
    shut: PALETTE_SHUT,
    mark: PALETTE_RETURN,
  });

  /* ---------- Refresh: measure again, and put everything where the scroll says ---------- */
  const onRefreshInit = () => {
    // Until onRefresh, ScrollTrigger renders the timeline back to its start and forward again: the app's layout waits.
    measuring = true;
    g = measureStage(viewport, captions);
    pieceSizes = measurePieces();
    written.clear();
    timeFlights();
  };
  const onRefresh = () => {
    measuring = false;
    shell.style.boxShadow = shellShadow();
    // Where the scroll says, at rest: a refresh never plays a layout switch.
    apply(morph.m, false);
    renderClip();
    closings.forEach((_, i) => writeClip(i));
    measureSwipe();
    // A gesture reads its function values (the keycap's place, the swipe's touch point) the first time it plays.
    // Record them again for the new geometry, where they stand, without firing callbacks.
    for (const t of [swipe, palette]) {
      const p = t.progress();
      t.progress(0, true).invalidate().progress(p, true);
    }
  };
  ScrollTrigger.addEventListener('refreshInit', onRefreshInit);
  ScrollTrigger.addEventListener('refresh', onRefresh);
  // ScrollTrigger first renders a timeline where the scroll is on the tick after it's made, from a delayed call made
  // with it. This one, made after it, runs after it: from then on the stage is placed, and a switch is watched.
  gsap.delayedCall(0.01, () => {
    placed = true;
    // A gesture still in its range plays on from where it waits; one the scroll has since left was set by leaving.
    for (const { trigger, timeline } of waiting.splice(0)) if (trigger.isActive) timeline.play();
  });

  // Development only: lets a capture script freeze any gesture at an exact moment.
  if (process.env.NODE_ENV !== 'production') {
    (window as unknown as { __stage?: object }).__stage = { tl, tapOpen, swipe, palette, morph, apply };
  }

  return () => {
    ScrollTrigger.removeEventListener('refreshInit', onRefreshInit);
    ScrollTrigger.removeEventListener('refresh', onRefresh);
    window.clearTimeout(idle);
    viewport.removeAttribute('data-moving');
    dockIsland(0, null);
    hideIsland(false);
    doneBy = { swipe: false, palette: false };
  };
}
