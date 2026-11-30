'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { COLLAGE, PIECE_SIZES, WORK_PICTURES } from '@/src/components/sections/Stage/widgets/Widgets';
import AppIcon from '@/src/components/ui/AppIcon';
import { brands, newTab, work, type WorkItem } from '@/src/content/site';
import { BEAT, unitPx } from '@/src/lib/beats';
import { gsap, ScrollTrigger } from '@/src/lib/gsap';
import { prefersReducedMotion, useIsoLayoutEffect, usePrefersReducedMotion } from '@/src/lib/hooks';
import { refreshInPlace } from '@/src/lib/place';
import { getLenis } from '@/src/lib/scroll';
import styles from './Work.module.css';

/** How far a surface recedes while the next one slides over it. */
const RECEDE = { scale: 0.94, radius: 28, dim: 0.12 };

/**
 * How much of its frame a piece may fill, across and down, and how far a small one may grow. The frames are sized by
 * CSS; Work scales each piece to fit (--k), as the stage does with its collage.
 */
const FIT = { w: 0.84, h: 0.74, max: 1.25 };

/** Work with a summary gets a picture and its two lines; the rest is listed briefly under it. */
const featured = work.items.filter(item => item.summary);
const brief = work.items.filter(item => !item.summary);

/** Multi-word names stay on one line: React Native never breaks after React. */
const keepTogether = (name: string) => name.replace(/ /g, ' ');

/** A link with no label in site.ts names the address it opens. */
function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/**
 * The work, on a sheet that slides up over the stage, rests with its last row on screen (BEAT.workHold), and recedes
 * the same way when Contact slides up over it. Each piece of work has its picture (its piece from the collage), what it
 * is and your part; work without its words yet is listed briefly under them.
 */
export default function Work() {
  const root = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  // Each picture's piece is drawn at its real size and scaled to fit its frame. ResizeObserver reports before paint,
  // so a piece is never drawn at the wrong size.
  useIsoLayoutEffect(() => {
    const frames = Array.from(root.current?.querySelectorAll<HTMLElement>('[data-picture]') ?? []);
    const fit = (frame: HTMLElement) => {
      const { w, h } = PIECE_SIZES[frame.dataset.kind as keyof typeof PIECE_SIZES];
      const k = Math.min((frame.clientWidth * FIT.w) / w, (frame.clientHeight * FIT.h) / h, FIT.max);
      frame.style.setProperty('--k', k.toFixed(4));
    };
    const observer = new ResizeObserver(entries => entries.forEach(entry => fit(entry.target as HTMLElement)));
    frames.forEach(frame => observer.observe(frame));
    return () => observer.disconnect();
  }, []);

  // The sheet pins once its bottom meets the viewport's bottom, which needs its height.
  useIsoLayoutEffect(() => {
    const section = root.current;
    const sheet = sheetRef.current;
    if (!section || !sheet) return;
    let height = 0;
    let timer = 0;
    const observer = new ResizeObserver(() => {
      const next = sheet.offsetHeight;
      if (next === height) return;
      const changed = height > 0;
      height = next;
      section.style.setProperty('--sheet-h', `${next}px`);
      // Contact starts where this sheet ends, so a later change moves its triggers. Every resize changes the
      // sheet's height, so this can come due before the resize event does: place.ts handles that first.
      if (changed) {
        window.clearTimeout(timer);
        timer = window.setTimeout(refreshInPlace, 200);
      }
    });
    observer.observe(sheet);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  useIsoLayoutEffect(() => {
    const section = root.current;
    const sheet = sheetRef.current;
    const dim = dimRef.current;
    if (!section || !sheet || !dim) return;
    const reduced = prefersReducedMotion();

    const ctx = gsap.context(self => {
      // Clearing up after a timeline isn't animation this context needs to revert. Left in it, every
      // pass back up the page would add two more tweens to it.
      const untracked = (fn: () => void) => () => self.ignore(fn);

      // The stage recedes while this sheet slides over it. Above that range it
      // keeps nothing inline, so scrolling back restores it exactly.
      const viewport = document.querySelector<HTMLElement>('[data-stage-viewport]');
      const stageDim = viewport?.querySelector<HTMLElement>('[data-stage-dim]');
      if (viewport) {
        const rest = untracked(() => {
          gsap.set(viewport, { clearProps: 'transform,borderRadius' });
          if (stageDim) gsap.set(stageDim, { clearProps: 'opacity' });
        });
        const stage = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'top top',
            scrub: true,
            onLeaveBack: rest,
            onRefresh: self => {
              if (self.progress === 0) rest();
            },
          },
        });
        if (!reduced) {
          gsap.set(viewport, { transformOrigin: '50% 0%', overflow: 'hidden' });
          stage.to(viewport, { scale: RECEDE.scale, borderRadius: RECEDE.radius }, 0);
        }
        if (stageDim) stage.to(stageDim, { opacity: RECEDE.dim }, 0);
      }

      // This sheet recedes the same way while Contact slides over it.
      const contact = document.getElementById('contact');
      if (!contact) return;

      // Scale about the top of what's on screen and clip to it, so the corners that
      // round are the visible ones even when the sheet is taller than the viewport.
      // Where that top is comes from the scroll alone, so a frame reads no layout: the
      // sheet scrolls with the section until it pins at its sticky top in Work.module.css,
      // min(0, 100svh - its height). The two lengths are measured on each refresh.
      let sectionTop = 0;
      let sheetHeight = 0;
      const frame = (progress: number, scroll: number) => {
        const receding = !reduced && progress > 0;
        sheet.toggleAttribute('data-receding', receding);
        if (!receding) {
          sheet.style.removeProperty('--sheet-lift');
          return;
        }
        const top = Math.max(sectionTop - scroll, Math.min(0, unitPx() - sheetHeight));
        sheet.style.setProperty('--sheet-lift', `${Math.max(0, -top)}px`);
      };

      const rest = untracked(() => {
        gsap.set(sheet, { clearProps: 'transform,--sheet-r' });
        gsap.set(dim, { clearProps: 'opacity' });
      });
      const sheetTl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: contact,
          start: 'top bottom',
          end: 'top top',
          scrub: true,
          onUpdate: st => frame(st.progress, st.scroll()),
          onLeaveBack: rest,
          onRefresh: st => {
            sectionTop = section.getBoundingClientRect().top + st.scroll();
            sheetHeight = sheet.offsetHeight;
            frame(st.progress, st.scroll());
            if (st.progress === 0) rest();
          },
        },
      });
      if (!reduced) sheetTl.to(sheet, { scale: RECEDE.scale, '--sheet-r': `${RECEDE.radius}px` }, 0);
      sheetTl.to(dim, { opacity: RECEDE.dim }, 0);

      return () => {
        sheet.removeAttribute('data-receding');
        sheet.style.removeProperty('--sheet-lift');
      };
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Keyboard focus never lands out of sight. Under Contact, or above the viewport
  // while the sheet is pinned (where scrolling it into view can't reach it), the
  // focused link would be hidden, so the page moves back until it shows. Clicks
  // are left alone: moving the page mid-click would pull the link from under the pointer.
  useEffect(() => {
    const section = root.current;
    const sheet = sheetRef.current;
    if (!section || !sheet) return;
    const place = (y: number) => {
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
      ScrollTrigger.update();
    };
    const onFocus = (event: FocusEvent) => {
      const el = event.target;
      if (!(el instanceof HTMLElement) || !el.matches(':focus-visible')) return;
      const box = el.getBoundingClientRect();
      const contact = document.getElementById('contact')?.getBoundingClientRect().top ?? Infinity;
      const sheetTop = section.getBoundingClientRect().top;
      const top = sheetTop + window.scrollY;
      if (box.top >= 0 && box.bottom <= Math.min(window.innerHeight, contact)) {
        // Keyboard focus finishes the sheet's slide, so it covers the stage and the Mac's menu bar and the Island is
        // back for the next Tab. The browser's own focus scroll centers the link, or leaves it where it already
        // shows, which can stop the sheet up to half a screen short. The link rides on the sheet, so it moves up
        // with it and stays in view.
        if (sheetTop > 0.5) place(top);
        return;
      }

      // Its place on the sheet, before any pin or scale
      let offset = 0;
      for (let node: HTMLElement | null = el; node && node !== sheet; node = node.offsetParent as HTMLElement | null) {
        offset += node.offsetTop;
      }
      // As far as a link ever needs the page to go: where the sheet pins, its last row on screen. The sheet holds
      // still from there for BEAT.workHold before Contact slides over it, so a link moved to never has Contact near.
      const clear = top + Math.max(0, sheet.offsetHeight - unitPx());
      const centered = top + offset + el.offsetHeight / 2 - window.innerHeight / 2;
      place(Math.min(Math.max(centered, top), clear));
    };
    section.addEventListener('focusin', onFocus);
    return () => section.removeEventListener('focusin', onFocus);
  }, []);

  return (
    <section
      ref={root}
      id="work"
      className={styles.work}
      // In the server's HTML, so the page has its full length from the first layout
      style={{ '--hold': `${BEAT.workHold * 100}svh` } as CSSProperties}
      aria-labelledby="work-title"
    >
      <div ref={sheetRef} className={styles.sheet} data-sheet>
        <div className={styles.index}>
          <h2 id="work-title" className={`display ${styles.title}`}>
            {work.title}
          </h2>

          <p className={styles.intro}>{work.intro}</p>

          <ul className={styles.cases}>
            {featured.map(item => (
              <Case key={`${item.brand}-${item.product ?? ''}`} item={item} />
            ))}
          </ul>

          {brief.length ? (
            <>
              <h3 className={styles.subtitle}>{work.more}</h3>
              <ul className={styles.list}>
                {brief.map(item => (
                  <Row key={`${item.brand}-${item.product ?? ''}`} item={item} />
                ))}
              </ul>
            </>
          ) : null}
        </div>
        <div ref={dimRef} className={styles.dim} aria-hidden />
      </div>
    </section>
  );
}

function ProductLink({ item, className }: { item: WorkItem; className?: string }) {
  if (!item.url) return null;
  return (
    <a className={`${styles.link} ${className ?? ''}`} href={item.url} target="_blank" rel="noreferrer">
      {item.linkLabel || hostOf(item.url)}
      <span className="visually-hidden"> {newTab}</span>
      <svg className={styles.arrow} viewBox="0 0 10 10" aria-hidden>
        <path
          d="M2.5 7.5l5-5M3.6 2.5h3.9v3.9"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}

/**
 * The product's piece from the collage (or, in WORK_PICTURES, the product as Collin built it), in a frame of morning
 * light. The words beside it say what it shows.
 */
function Picture({ id }: { id: WorkItem['brand'] }) {
  const piece = WORK_PICTURES[id] ?? COLLAGE.find(entry => entry.id === id);
  if (!piece) return null;
  const { w, h } = PIECE_SIZES[piece.kind];
  const { Component } = piece;
  return (
    <div className={styles.picture} data-picture data-kind={piece.kind} aria-hidden>
      <div className={styles.pictureScale} style={{ '--w': w, '--h': h } as CSSProperties}>
        <Component />
      </div>
    </div>
  );
}

function Case({ item }: { item: WorkItem }) {
  const name = item.product ?? brands[item.brand].name;
  const facts = [
    { label: work.facts.role, value: item.role },
    { label: work.facts.platforms, value: item.surfaces.join(', ') },
    { label: work.facts.stack, value: item.stack?.map(keepTogether).join(', ') },
  ].filter(fact => fact.value);
  return (
    <li className={styles.case}>
      <Picture id={item.brand} />
      <div className={styles.text}>
        <h3 className={styles.caseName}>
          <AppIcon id={item.brand} size={28} />
          {name}
        </h3>
        <p className={styles.summary}>{item.summary}</p>
        {item.result ? <p className={styles.result}>{item.result}</p> : null}
        <dl className={styles.facts}>
          {facts.map(fact => (
            <div key={fact.label} className={styles.fact}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
        <ProductLink item={item} className={styles.caseLink} />
      </div>
    </li>
  );
}

function Row({ item }: { item: WorkItem }) {
  const name = item.product ?? brands[item.brand].name;
  return (
    <li className={styles.row}>
      <AppIcon id={item.brand} size={56} className={styles.icon} />
      <div className={styles.body}>
        <span className={styles.name}>{name}</span>
        <span className={styles.surfaces}>
          <span className="visually-hidden">, </span>
          {item.surfaces.join(', ')}
        </span>
        <ProductLink item={item} />
      </div>
    </li>
  );
}
