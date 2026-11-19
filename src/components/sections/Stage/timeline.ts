import { gsap, ScrollTrigger } from '@/src/lib/gsap';

/**
 * One scrubbed timeline drives the whole stage. Its duration is measured in
 * viewport heights of scroll (1 unit = 100vh), so positions below read as
 * "this happens 2.45 screens into the section".
 *
 *  0.00 - 1.00  the lock screen slides away above this section
 *  1.00 - 2.40  widgets fly in from the edges, title settles
 *  2.45 - 3.20  the screen shrinks into a phone; widgets become app icons
 *  3.45 - 3.85  tap "Yours", the app opens
 *  3.85 - 5.25  Design, Build, Ship
 */
export const STAGE_UNITS = 5.5;

const PHONE = { w: 390, h: 844, radius: 55, bezel: 13 };

/** Where each widget lands on the phone's home screen, in phone points. */
const HOME_TARGETS: Record<string, { x: number; y: number; w?: number; h?: number }> = {
  henri: { x: 195, y: 146.75, w: 338 },
  american: { x: 69, y: 283, h: 62 },
  fred: { x: 153, y: 283, h: 62 },
  taxact: { x: 237, y: 283, h: 62 },
  consumer: { x: 321, y: 283, h: 62 },
  bilfinger: { x: 69, y: 388, h: 62 },
};

/** The "Yours" icon's rect on the home screen, used to open the app from it. */
const YOURS_CLIP = 'inset(357px 206px 425px 122px round 14px)';
const FULL_CLIP = 'inset(0px 0px 0px 0px round 0px)';

export type StageLayout = 'wide' | 'medium' | 'narrow';

export interface StageGeometry {
  vw: number;
  vh: number;
  layout: StageLayout;
  pw: number;
  ph: number;
  px: number;
  py: number;
  pr: number;
  ps: number;
  bz: number;
  cx: number;
  cy: number;
}

export function measureStage(viewport: HTMLElement): StageGeometry {
  const vw = viewport.clientWidth;
  const vh = viewport.clientHeight;
  const layout: StageLayout = vw >= 1180 ? 'wide' : vw >= 760 ? 'medium' : 'narrow';
  const ph = layout === 'narrow' ? Math.min(vh * 0.64, 600) : Math.min(vh * 0.78, 740);
  const pw = (ph * PHONE.w) / PHONE.h;
  const ps = pw / PHONE.w;
  const cx = layout === 'medium' ? vw * 0.68 : vw / 2;
  const cy = layout === 'narrow' ? vh - ph / 2 - Math.max(20, vh * 0.035) : vh / 2;
  return {
    vw,
    vh,
    layout,
    pw,
    ph,
    ps,
    cx,
    cy,
    px: cx - pw / 2,
    py: cy - ph / 2,
    pr: PHONE.radius * ps,
    bz: PHONE.bezel * ps,
  };
}

function applyGeometry(viewport: HTMLElement, g: StageGeometry) {
  const set = (name: string, value: number, unit = 'px') => viewport.style.setProperty(name, `${value}${unit}`);
  set('--pw', g.pw);
  set('--ph', g.ph);
  set('--px', g.px);
  set('--py', g.py);
  set('--pr', g.pr);
  set('--bz', g.bz);
  set('--ps', g.ps, '');
  viewport.dataset.layout = g.layout;
}

function screenClip(p: number, g: StageGeometry) {
  const top = g.py * p;
  const left = g.px * p;
  const right = (g.vw - g.px - g.pw) * p;
  const bottom = (g.vh - g.py - g.ph) * p;
  const radius = g.pr * Math.min(1, p * 1.3);
  return `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`;
}

/** Offset that pushes a widget off screen along the ray from the center through it. */
function edgeOffset(el: HTMLElement, g: StageGeometry) {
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
  const t = Math.min(tx, ty) + 80;
  return { x: ux * t, y: uy * t };
}

function homeOffset(el: HTMLElement, g: StageGeometry) {
  const target = HOME_TARGETS[el.dataset.id ?? ''] ?? { x: 195, y: 420, h: 62 };
  const tx = g.px + target.x * g.ps;
  const ty = g.py + target.y * g.ps;
  const scale = target.w ? (target.w * g.ps) / el.offsetWidth : ((target.h ?? 62) * g.ps) / el.offsetHeight;
  return {
    x: tx - (el.offsetLeft + el.offsetWidth / 2),
    y: ty - (el.offsetTop + el.offsetHeight / 2),
    scale,
  };
}

export function buildStageTimeline(root: HTMLElement, { reducedMotion }: { reducedMotion: boolean }) {
  const q = gsap.utils.selector(root);
  const viewport = q('[data-viewport]')[0] as HTMLElement;
  const screen = q('[data-screen]')[0] as HTMLElement;
  const widgets = q('[data-widget]') as HTMLElement[];
  const stepLabels = q('[data-step-label]');
  const stepBodies = q('[data-step-body]');
  const artifacts = {
    design: q('[data-artifact="design"]'),
    build: q('[data-artifact="build"]'),
    ship: q('[data-artifact="ship"]'),
  };

  let g = measureStage(viewport);
  applyGeometry(viewport, g);
  const onRefreshInit = () => {
    g = measureStage(viewport);
    applyGeometry(viewport, g);
  };
  ScrollTrigger.addEventListener('refreshInit', onRefreshInit);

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

  const clip = { p: 0 };
  const renderClip = () => {
    screen.style.clipPath = screenClip(clip.p, g);
  };
  renderClip();

  // Starting states. Staggered fromTo tweens only pre-render their first
  // target, so everything that staggers starts from an explicit set().
  gsap.set(stepLabels, { opacity: 0, y: 16 });
  gsap.set(stepBodies, { opacity: 0, y: 14 });
  gsap.set('[data-block]', { opacity: 0, y: 12 });
  gsap.set('[data-line]', { opacity: 0.12 });
  gsap.set('[data-toast]', { opacity: 0, y: reducedMotion ? 0 : -48, scale: reducedMotion ? 1 : 0.94 });
  gsap.set('[data-check]', { scale: 0 });

  /* ---------- Title ---------- */
  tl.fromTo('[data-title-text]', { scale: 2.3 }, { scale: 1, duration: 2.3, ease: 'power2.inOut' }, 0);
  tl.fromTo('[data-caption]', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.25 }, 2.1);

  /* ---------- Widgets fly in ---------- */
  widgets.forEach((el, i) => {
    const start = 1 + i * 0.06;
    const rotation = (i % 2 ? 1 : -1) * (6 + (i % 3) * 3);
    if (reducedMotion) {
      tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.4 }, start + 0.6);
    } else {
      tl.fromTo(
        el,
        { x: () => edgeOffset(el, g).x, y: () => edgeOffset(el, g).y, rotation },
        { x: 0, y: 0, rotation: 0, duration: 1.1, ease: 'power3.out' },
        start
      );
    }
  });

  /* ---------- Screen becomes a phone ---------- */
  tl.to('[data-title-text]', { scale: 0.55, opacity: 0, y: -40, duration: 0.4, ease: 'power2.in' }, 2.45);
  tl.to('[data-caption]', { opacity: 0, duration: 0.2 }, 2.45);
  tl.to(clip, { p: 1, duration: 0.72, ease: 'power2.inOut', onUpdate: renderClip }, 2.45);

  widgets.forEach((el, i) => {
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
        duration: 0.72,
        ease: 'power2.inOut',
      },
      2.45 + i * 0.015
    );
    tl.to(el, { opacity: 0, duration: 0.18 }, 3.02);
  });

  tl.fromTo('[data-phone]', { opacity: 0 }, { opacity: 1, duration: 0.22 }, 2.98);
  tl.fromTo('[data-home]', { scale: reducedMotion ? 1 : 1.06 }, { scale: 1, duration: 0.3, ease: 'power2.out' }, 2.98);
  tl.fromTo('[data-bezel]', { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power2.out' }, 2.98);

  /* ---------- Process copy appears ---------- */
  tl.fromTo('[data-intro]', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.25 }, 3.15);
  tl.to(stepLabels, { opacity: 0.32, y: 0, duration: 0.25, stagger: 0.04 }, 3.2);

  /* ---------- Tap "Yours", the app opens ---------- */
  tl.to('[data-yours]', { scale: 0.86, duration: 0.08, ease: 'power2.out' }, 3.45);
  tl.to('[data-yours]', { scale: 1, duration: 0.1, ease: 'power2.out' }, 3.53);
  tl.fromTo('[data-tap]', { opacity: 0, scale: 0.2 }, { opacity: 0.7, scale: 1.2, duration: 0.07 }, 3.45);
  tl.to('[data-tap]', { opacity: 0, scale: 2.4, duration: 0.12 }, 3.52);

  tl.fromTo('[data-app]', { opacity: 0 }, { opacity: 1, duration: 0.03 }, 3.56);
  tl.fromTo(
    '[data-app]',
    { clipPath: YOURS_CLIP },
    { clipPath: FULL_CLIP, duration: 0.3, ease: 'power3.inOut' },
    3.56
  );
  tl.fromTo(
    '[data-app-inner]',
    { scale: reducedMotion ? 1 : 0.42 },
    { scale: 1, duration: 0.3, ease: 'power3.inOut' },
    3.56
  );
  tl.to('[data-home]', { scale: reducedMotion ? 1 : 1.14, opacity: 0, duration: 0.26, ease: 'power2.in' }, 3.56);
  tl.fromTo('[data-status]', { color: '#ffffff' }, { color: '#11132e', duration: 0.08 }, 3.66);

  /* ---------- Steps ---------- */
  const activate = (index: number, at: number) => {
    stepLabels.forEach((label, i) => {
      tl.to(label, { opacity: i === index ? 1 : 0.32, duration: 0.1 }, at);
    });
    stepBodies.forEach((body, i) => {
      if (i === index) {
        tl.to(body, { opacity: 1, y: 0, duration: 0.14 }, at + 0.02);
      } else if (i === index - 1) {
        tl.to(body, { opacity: 0, y: -10, duration: 0.1 }, at);
      }
    });
  };

  // Design
  activate(0, 3.86);
  tl.fromTo('[data-redlines]', { opacity: 0 }, { opacity: 1, duration: 0.14 }, 3.92);
  tl.fromTo(artifacts.design, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.16 }, 3.88);

  // Build
  activate(1, 4.3);
  tl.to('[data-redlines]', { opacity: 0, duration: 0.1 }, 4.3);
  tl.to(artifacts.design, { opacity: 0, y: -20, duration: 0.1 }, 4.3);
  tl.fromTo(artifacts.build, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.14 }, 4.36);
  tl.to('[data-block]', { opacity: 1, y: 0, duration: 0.1, stagger: 0.045 }, 4.36);
  tl.to('[data-wire]', { opacity: 0, duration: 0.12 }, 4.58);
  tl.to('[data-line]', { opacity: 1, duration: 0.04, stagger: 0.022 }, 4.4);

  // Ship
  activate(2, 4.76);
  tl.to(artifacts.build, { opacity: 0, y: -20, duration: 0.1 }, 4.76);
  tl.fromTo(artifacts.ship, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.14 }, 4.82);
  tl.to('[data-toast]', { opacity: 1, y: 0, scale: 1, duration: 0.14, stagger: 0.12, ease: 'back.out(1.6)' }, 4.86);
  tl.to('[data-check]', { scale: 1, duration: 0.07, stagger: 0.05, ease: 'back.out(2)' }, 4.9);
  tl.fromTo('[data-live]', { opacity: 0 }, { opacity: 1, duration: 0.08 }, 5.12);

  // Pad to the full length so 1 unit always equals 100vh of scroll.
  tl.set({}, {}, STAGE_UNITS);

  return () => {
    ScrollTrigger.removeEventListener('refreshInit', onRefreshInit);
  };
}
