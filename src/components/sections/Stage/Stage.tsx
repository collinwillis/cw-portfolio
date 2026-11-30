'use client';

import { useRef, type CSSProperties } from 'react';
import AppIcon from '@/src/components/ui/AppIcon';
import { STAGE_UNITS } from '@/src/lib/beats';
import { gsap } from '@/src/lib/gsap';
import { prefersReducedMotion, useIsoLayoutEffect, usePrefersReducedMotion } from '@/src/lib/hooks';
import { refreshInPlace } from '@/src/lib/place';
import { brands, productName, stage } from '@/src/content/site';
import Device from './device/Device';
import MenuBar from './MenuBar';
import { buildStageTimeline } from './timeline';
import { COLLAGE, PIECE_SIZES, pieceBoxStyle } from './widgets/Widgets';
import styles from './Stage.module.css';

/**
 * The work, then the craft: pieces of real products fly onto a page, the
 * page closes into a phone, and one small demo app is followed from the phone
 * to a browser to a Mac. Timing lives in src/lib/beats.ts; the choreography
 * in timeline.ts.
 */
export default function Stage() {
  const root = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    let cleanup: (() => void) | undefined;
    const ctx = gsap.context(self => {
      cleanup = buildStageTimeline(el, { reducedMotion: prefersReducedMotion(), untracked: fn => self.ignore(fn) });
    }, el);
    // The collage is laid out around the title, so if Mona Sans arrives after the page has measured, measure again.
    let live = true;
    if (document.fonts && document.fonts.status !== 'loaded') {
      document.fonts.ready.then(() => {
        if (live) refreshInPlace();
      });
    }
    return () => {
      live = false;
      cleanup?.();
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={root}
      className={styles.stage}
      style={{ '--units': STAGE_UNITS } as CSSProperties}
      aria-labelledby="stage-title"
      data-stage
    >
      <div className={styles.viewport} data-viewport data-stage-viewport>
        <div className={styles.glow} data-glow aria-hidden />

        {/* The phone's body, which grows in around the page as it closes into a screen */}
        <div className={styles.shell} data-shell aria-hidden />

        <div className={styles.screen} data-screen>
          <div className={styles.screenSky} data-screen-sky aria-hidden />
          <div className={styles.title}>
            <h2 id="stage-title" className={`display ${styles.titleText}`} data-title-text>
              <span className={styles.line}>{stage.title[0]}</span>{' '}
              <span className={styles.line}>{stage.title[1]}</span>
            </h2>
            <p className={styles.caption} data-caption>
              {stage.caption}
            </p>
          </div>
        </div>

        {/* The caption right before it introduces this list, so it needs no label of its own */}
        <ul className={styles.pieces} data-pieces>
          {COLLAGE.map(({ id, kind, Component }) => (
            <li
              key={id}
              className={styles.piece}
              data-piece
              data-id={id}
              data-kind={kind}
              style={{ ...pieceBoxStyle(kind), '--tile': brands[id].tile } as CSSProperties}
            >
              <span className="visually-hidden">{productName(id)}</span>
              <div className={styles.pieceScale} data-piece-body aria-hidden>
                <Component />
                {/* What the piece closes into on the home screen */}
                {id === 'henri' ? null : (
                  <span className={styles.pieceIcon} data-piece-icon>
                    <AppIcon id={id} size={PIECE_SIZES[kind].h} />
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className={styles.captions} data-captions>
          {/* For the eye. Screen readers hear what each surface shows in the demo's description instead */}
          <ul className={styles.labels} aria-hidden>
            {stage.surfaces.map(surface => (
              <li key={surface.id} className={styles.label} data-surface-label>
                {surface.label}
              </li>
            ))}
          </ul>
          <div className={styles.bodies}>
            <p className={styles.body} data-surface-body>
              {stage.demo}
            </p>
            <p className="visually-hidden">{stage.demoAlt}</p>
          </div>
        </div>

        <div className={styles.ruler} data-ruler aria-hidden>
          <span className={styles.rulerLine} />
          {[600, 900].map(bp =>
            ['l', 'r'].map(side => (
              <span key={`${bp}${side}`} className={styles.tick} data-tick={bp} data-side={side}>
                {side === 'r' ? <span>{bp}</span> : null}
              </span>
            ))
          )}
          <span className={styles.rulerLabel}>
            <span data-ruler-size>390 × 844</span>
            <b data-ruler-bp>sm</b>
          </span>
        </div>

        <MenuBar />
        <Device />

        <span className={styles.keycap} data-keycap aria-hidden>
          <span>⌘</span>K
        </span>
        <div className={styles.dim} data-stage-dim aria-hidden />
      </div>
    </section>
  );
}
