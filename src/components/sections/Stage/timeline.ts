import { Flip, gsap, ScrollTrigger } from '@/src/lib/gsap';

/**
 * One scrubbed timeline drives the stage. Its duration is measured in
 * viewport heights of scroll (1 unit = 100vh):
 *
 *  0.00 - 1.00  the lock screen lifts away above this section
 *  1.00 - 2.40  pieces of the work fly in from the edges, the title settles
 *  2.45 - 3.20  the screen shrinks into a phone; pieces become app icons
 *  3.38 - 3.80  tap Today, the app opens
 *  3.80 - 4.05  a task gets checked off
 *  4.15 - 4.85  the phone widens into a browser; the layout responds
 *  5.00 - 5.40  the browser becomes a desktop window
 *  5.45 - 5.85  the command palette finds a task
 */
export const STAGE_UNITS = 6;

const FRAMES = {
  phone: { w: 390, h: 844, r: 55 },
  browser: { w: 1280, h: 800, r: 12 },
  desktop: { w: 1200, h: 760, r: 12 },
};

const TOOLBAR = { browser: 46, desktop: 40 };

/** Where each piece lands on the phone's home screen, in phone points. */
const HOME_TARGETS: Record<string, { x: number; y: number; w?: number; h?: number }> = {
  henri: { x: 195, y: 145.8, w: 338 },
  american: { x: 69, y: 283, h: 62 },
  fred: { x: 153, y: 283, h: 62 },
  taxact: { x: 237, y: 283, h: 62 },
  consumer: { x: 321, y: 283, h: 62 },
  bilfinger: { x: 69, y: 388, h: 62 },
};

/** The Today icon's rect on the home screen; the app opens out of it. */
const TODAY_CLIP = 'inset(357px 206px 425px 122px round 14px)';
const FULL_CLIP = 'inset(0px 0px 0px 0px round 0px)';
const TYPED = 'release';
const RING = 2 * Math.PI * 34;

type Layout = 'side' | 'stacked';
interface Placement {
  cx: number;
  cy: number;
  s: number;
}
interface Geometry {
  vw: number;
  vh: number;
  layout: Layout;
  phone: Placement;
  browser: Placement;
  desktop: Placement;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function fit(frame: { w: number; h: number }, box: { x: number; y: number; w: number; h: number }): Placement {
  return { cx: box.x + box.w / 2, cy: box.y + box.h / 2, s: Math.min(box.w / frame.w, box.h / frame.h) };
}

export function measureStage(viewport: HTMLElement): Geometry {
  const vw = viewport.clientWidth;
  const vh = viewport.clientHeight;
  const layout: Layout = vw >= 1100 ? 'side' : 'stacked';
  const gutter = Math.min(64, Math.max(20, vw * 0.04));

  if (layout === 'side') {
    const captionWidth = Math.min(400, vw * 0.27);
    const phoneBox = { x: 0, y: vh * 0.1, w: vw, h: vh * 0.8 };
    const wideX = gutter + captionWidth + 72;
    const wideBox = { x: wideX, y: vh * 0.13, w: vw - wideX - gutter, h: vh * 0.74 };
    return {
      vw,
      vh,
      layout,
      phone: fit(FRAMES.phone, phoneBox),
      browser: fit(FRAMES.browser, wideBox),
      desktop: fit(FRAMES.desktop, wideBox),
    };
  }

  // Stacked: captions sit on top, the device below them.
  const top = vw < 600 ? 206 : 196;
  const box = { x: gutter * 0.75, y: top, w: vw - gutter * 1.5, h: vh - top - Math.max(20, vh * 0.035) };
  return {
    vw,
    vh,
    layout,
    phone: fit(FRAMES.phone, box),
    browser: fit(FRAMES.browser, box),
    desktop: fit(FRAMES.desktop, box),
  };
}

/** The phone's screen rect, which the collage shrinks into. */
function phoneScreen(g: Geometry) {
  const { cx, cy, s } = g.phone;
  const w = FRAMES.phone.w * s;
  const h = FRAMES.phone.h * s;
  return { x: cx - w / 2, y: cy - h / 2, w, h, r: FRAMES.phone.r * s };
}

function screenClip(p: number, g: Geometry) {
  const rect = phoneScreen(g);
  const top = rect.y * p;
  const left = rect.x * p;
  const right = (g.vw - rect.x - rect.w) * p;
  const bottom = (g.vh - rect.y - rect.h) * p;
  const radius = rect.r * Math.min(1, p * 1.3);
  return `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`;
}

/** Offset that pushes a piece off screen along the ray from the center through it. */
function edgeOffset(el: HTMLElement, g: Geometry) {
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const ex = el.offsetLeft + w / 2;
  const ey = el.offsetTop + h / 2;
  const dx = ex - g.vw / 2;
  const dy = ey - g.vh / 2;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const tx = ux > 0 ? (g.vw + w / 2 - ex) / ux : ux < 0 ? (-w / 2 - ex) / ux : Infinity;
  const ty = uy > 0 ? (g.vh + h / 2 - ey) / uy : uy < 0 ? (-h / 2 - ey) / uy : Infinity;
  const t = Math.min(tx, ty) + 60;
  return { x: ux * t, y: uy * t };
}

/** Offset and scale that drop a piece onto its icon on the home screen. */
function homeOffset(el: HTMLElement, g: Geometry) {
  const target = HOME_TARGETS[el.dataset.id ?? ''] ?? { x: 195, y: 420, h: 62 };
  const { cx, cy, s } = g.phone;
  const tx = cx + (target.x - FRAMES.phone.w / 2) * s;
  const ty = cy + (target.y - FRAMES.phone.h / 2) * s;
  const scale = target.w ? (target.w * s) / el.offsetWidth : ((target.h ?? 62) * s) / el.offsetHeight;
  return { x: tx - (el.offsetLeft + el.offsetWidth / 2), y: ty - (el.offsetTop + el.offsetHeight / 2), scale };
}

export function buildStageTimeline(root: HTMLElement, { reducedMotion }: { reducedMotion: boolean }) {
  const q = gsap.utils.selector(root);
  const one = (selector: string) => q(selector)[0] as HTMLElement;

  const viewport = one('[data-viewport]');
  const screen = one('[data-screen]');
  const device = one('[data-device]');
  const app = one('[data-today]');
  const ruler = one('[data-ruler]');
  const rulerSize = one('[data-ruler-size]');
  const rulerBp = one('[data-ruler-bp]');
  const glow = one('[data-glow]');
  const typed = one('[data-typed]');
  const pieces = q('[data-piece]') as HTMLElement[];
  const labels = q('[data-surface-label]');
  const bodies = q('[data-surface-body]');
  const phoneChrome = q('[data-bezel], [data-phone-chrome]') as HTMLElement[];
  const urlParts = q('[data-url]') as HTMLElement[];
  const windowTitle = one('[data-window-title]');
  const flipTargets = Array.from(app.querySelectorAll<HTMLElement>('[data-flip]'));

  let g = measureStage(viewport);
  viewport.dataset.layout = g.layout;

  /* ---------- The device, as a function of one number ----------
     m = 0 is the phone, 1 the browser, 2 the desktop window. Everything
     about the frame derives from it, so scrubbing backwards is exact. */
  const morph = { m: 0 };
  let currentBp = '';
  let currentSurface = '';

  const apply = (m: number) => {
    const [a, b, t] = m <= 1 ? [FRAMES.phone, FRAMES.browser, m] : [FRAMES.browser, FRAMES.desktop, m - 1];
    const [pa, pb] = m <= 1 ? [g.phone, g.browser] : [g.browser, g.desktop];
    const w = lerp(a.w, b.w, t);
    const h = lerp(a.h, b.h, t);
    const r = lerp(a.r, b.r, m <= 1 ? 1 - Math.pow(1 - t, 2.2) : t);
    const cx = lerp(pa.cx, pb.cx, t);
    const cy = lerp(pa.cy, pb.cy, t);
    const s = lerp(pa.s, pb.s, t);
    const toolbar = m <= 1 ? TOOLBAR.browser * clamp01((m - 0.12) / 0.38) : lerp(TOOLBAR.browser, TOOLBAR.desktop, t);

    device.style.width = `${w}px`;
    device.style.height = `${h}px`;
    device.style.transform = `translate(${cx - w / 2}px, ${cy - h / 2}px) scale(${s})`;
    device.style.setProperty('--r', `${r}px`);
    device.style.setProperty('--toolbar', `${toolbar}px`);

    const phoneOpacity = String(1 - clamp01(m / 0.2));
    phoneChrome.forEach((el) => (el.style.opacity = phoneOpacity));
    const urlOpacity = m <= 1 ? clamp01((m - 0.28) / 0.25) : 1 - clamp01((m - 1) / 0.35);
    urlParts.forEach((el) => (el.style.opacity = String(urlOpacity)));
    windowTitle.style.opacity = String(clamp01((m - 1.35) / 0.3));

    // The ruler measures the browser while it resizes, like responsive mode.
    const visualW = w * s;
    const visualH = h * s;
    ruler.style.width = `${visualW}px`;
    ruler.style.transform = `translate(${cx - visualW / 2}px, ${cy - visualH / 2 - 38}px)`;
    ruler.style.opacity = String(clamp01((m - 0.1) / 0.15) * (1 - clamp01((m - 1.02) / 0.18)));
    rulerSize.textContent = `${Math.round(w)} × ${Math.round(h - toolbar)}`;

    glow.style.transform = `translate(${cx}px, ${cy}px)`;

    const bp = w < 600 ? 'sm' : w < 900 ? 'md' : 'lg';
    const surface = m < 0.04 ? 'phone' : m < 1.45 ? 'web' : 'desktop';
    rulerBp.textContent = bp;
    if (bp !== currentBp || surface !== currentSurface) {
      const animate = currentBp !== '' && !reducedMotion;
      const state = animate ? Flip.getState(flipTargets) : null;
      app.dataset.bp = bp;
      app.dataset.surface = surface;
      device.dataset.surface = surface;
      currentBp = bp;
      currentSurface = surface;
      if (state) Flip.from(state, { duration: 0.6, ease: 'power3.inOut', simple: true });
    }
  };

  const clip = { p: 0 };
  const renderClip = () => {
    screen.style.clipPath = screenClip(clip.p, g);
  };

  const onRefreshInit = () => {
    g = measureStage(viewport);
    viewport.dataset.layout = g.layout;
  };
  const onRefresh = () => {
    apply(morph.m);
    renderClip();
  };
  ScrollTrigger.addEventListener('refreshInit', onRefreshInit);
  ScrollTrigger.addEventListener('refresh', onRefresh);

  const tl = gsap.timeline({
    defaults: { ease: 'none', duration: 1 },
    scrollTrigger: {
      trigger: root,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.6,
      invalidateOnRefresh: true,
    },
  });

  renderClip();
  apply(0);

  // Starting states. Staggered tweens only pre-render their first target,
  // so anything that staggers starts from an explicit set().
  gsap.set(labels, { opacity: 0, y: 14 });
  gsap.set(bodies, { opacity: 0, y: 12 });
  gsap.set('[data-palette]', { xPercent: -50, opacity: 0, y: -10, scale: 0.97 });

  /* ---------- Title and caption ---------- */
  tl.fromTo('[data-title-text]', { scale: 1.85 }, { scale: 1, duration: 2.3, ease: 'power2.inOut' }, 0);
  tl.fromTo('[data-caption]', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25 }, 2.1);

  /* ---------- The work flies in ---------- */
  pieces.forEach((el, i) => {
    const start = 1 + i * 0.06;
    if (reducedMotion) {
      tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.4 }, start + 0.6);
      return;
    }
    const rotation = (i % 2 ? 1 : -1) * (2 + (i % 3));
    tl.fromTo(
      el,
      { x: () => edgeOffset(el, g).x, y: () => edgeOffset(el, g).y, rotation },
      { x: 0, y: 0, rotation: 0, duration: 1.1, ease: 'power3.out' },
      start
    );
  });

  /* ---------- The screen becomes a phone ---------- */
  tl.to('[data-title-text]', { scale: 0.6, opacity: 0, duration: 0.38, ease: 'power2.in' }, 2.45);
  tl.to('[data-caption]', { opacity: 0, duration: 0.18 }, 2.45);
  tl.to(clip, { p: 1, duration: 0.7, ease: 'power2.inOut', onUpdate: renderClip }, 2.45);

  pieces.forEach((el, i) => {
    if (reducedMotion) {
      tl.to(el, { opacity: 0, duration: 0.3 }, 2.7);
      return;
    }
    tl.to(
      el,
      {
        x: () => homeOffset(el, g).x,
        y: () => homeOffset(el, g).y,
        scale: () => homeOffset(el, g).scale,
        duration: 0.7,
        ease: 'power2.inOut',
      },
      2.45 + i * 0.015
    );
    tl.to(el, { opacity: 0, duration: 0.18 }, 3.0);
  });

  tl.fromTo(device, { opacity: 0 }, { opacity: 1, duration: 0.22 }, 2.96);
  tl.fromTo('[data-home]', { scale: reducedMotion ? 1 : 1.05 }, { scale: 1, duration: 0.3, ease: 'power2.out' }, 2.96);
  tl.fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 0.45 }, 2.85);
  tl.to(screen, { autoAlpha: 0, duration: 0.04 }, 3.24);

  /* ---------- Captions arrive ---------- */
  tl.to(labels, { opacity: 0.28, y: 0, duration: 0.24, stagger: 0.04 }, 3.15);

  /* ---------- Tap Today, the app opens ---------- */
  tl.to('[data-today-icon]', { scale: 0.88, duration: 0.07, ease: 'power2.out' }, 3.38);
  tl.to('[data-today-icon]', { scale: 1, duration: 0.08, ease: 'power2.out' }, 3.45);
  tl.fromTo('[data-app]', { opacity: 0 }, { opacity: 1, duration: 0.03 }, 3.48);
  tl.fromTo('[data-app]', { clipPath: TODAY_CLIP }, { clipPath: FULL_CLIP, duration: 0.3, ease: 'power3.inOut' }, 3.48);
  tl.fromTo(
    '[data-app-inner]',
    { scale: reducedMotion ? 1 : 0.42 },
    { scale: 1, duration: 0.3, ease: 'power3.inOut' },
    3.48
  );
  tl.to('[data-home]', { scale: reducedMotion ? 1 : 1.12, opacity: 0, duration: 0.26, ease: 'power2.in' }, 3.48);
  tl.fromTo('[data-status]', { color: '#ffffff' }, { color: '#15161a', duration: 0.08 }, 3.58);

  /* ---------- Captions follow the device ---------- */
  const activate = (index: number, at: number) => {
    labels.forEach((label, i) => {
      tl.to(label, { opacity: i === index ? 1 : 0.28, duration: 0.1 }, at);
    });
    // The old paragraph clears before the new one arrives; text never overlaps.
    bodies.forEach((body, i) => {
      if (i === index) tl.to(body, { opacity: 1, y: 0, duration: 0.12 }, at + 0.09);
      else if (i === index - 1) tl.to(body, { opacity: 0, y: -8, duration: 0.07 }, at);
    });
  };

  activate(0, 3.62);

  /* ---------- A task gets done ---------- */
  const first = one('[data-task="t1"]');
  tl.to(
    first.querySelector('[data-check]'),
    { backgroundColor: '#2f7bf6', boxShadow: 'rgba(47, 123, 246, 1) 0px 0px 0px 1.5px inset', duration: 0.07 },
    3.82
  );
  tl.to(first.querySelector('[data-check] svg'), { opacity: 1, duration: 0.05 }, 3.85);
  tl.to(first.querySelector('[data-strike]'), { scaleX: 1, duration: 0.12, ease: 'power1.inOut' }, 3.86);
  tl.to(first.querySelector('b'), { opacity: 0.42, duration: 0.1 }, 3.9);
  tl.to('[data-ring]', { attr: { 'stroke-dasharray': `${RING * 0.75} ${RING}` }, duration: 0.18, ease: 'power2.out' }, 3.86);
  tl.to('[data-count-before]', { opacity: 0, y: -8, duration: 0.06 }, 3.9);
  tl.fromTo('[data-count-after]', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.06 }, 3.92);

  /* ---------- Phone to browser to desktop ---------- */
  const morphEase = reducedMotion ? 'steps(1)' : 'power2.inOut';
  tl.to(morph, { m: 1, duration: 0.7, ease: morphEase, onUpdate: () => apply(morph.m) }, 4.15);
  activate(1, 4.3);
  tl.to(morph, { m: 2, duration: 0.4, ease: morphEase, onUpdate: () => apply(morph.m) }, 5.0);
  activate(2, 5.08);

  /* ---------- Command palette ---------- */
  const typing = { n: 0 };
  tl.fromTo('[data-scrim]', { opacity: 0 }, { opacity: 1, duration: 0.08 }, 5.45);
  tl.to('[data-palette]', { opacity: 1, y: 0, scale: 1, duration: 0.08, ease: 'power2.out' }, 5.45);
  tl.to(
    typing,
    {
      n: TYPED.length,
      duration: 0.2,
      onUpdate: () => {
        typed.textContent = TYPED.slice(0, Math.round(typing.n));
      },
    },
    5.52
  );
  tl.to('[data-palette]', { opacity: 0, y: -6, scale: 0.98, duration: 0.08, ease: 'power2.in' }, 5.82);
  tl.to('[data-scrim]', { opacity: 0, duration: 0.08 }, 5.84);

  // Pad to the full length so 1 unit always equals 100vh of scroll.
  tl.set({}, {}, STAGE_UNITS);

  return () => {
    ScrollTrigger.removeEventListener('refreshInit', onRefreshInit);
    ScrollTrigger.removeEventListener('refresh', onRefresh);
  };
}
