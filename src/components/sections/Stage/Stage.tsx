'use client';

import { useRef } from 'react';
import { gsap } from '@/src/lib/gsap';
import { useIsoLayoutEffect, usePrefersReducedMotion } from '@/src/lib/hooks';
import { brands, stage } from '@/src/content/site';
import Device from './device/Device';
import { buildStageTimeline } from './timeline';
import { COLLAGE, pieceBoxStyle } from './widgets/Widgets';
import styles from './Stage.module.css';

/**
 * The work, then the craft: pieces of real products fly onto a home screen,
 * the screen becomes a phone, and one small app is followed from the phone
 * to a browser to a desktop window.
 */
export default function Stage() {
  const root = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    let cleanup: (() => void) | undefined;
    const ctx = gsap.context(() => {
      cleanup = buildStageTimeline(el, { reducedMotion });
    }, el);
    return () => {
      cleanup?.();
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section ref={root} className={styles.stage} aria-labelledby="stage-title">
      <span id="work" className={styles.marker} style={{ top: '240vh' }} />

      <div className={styles.viewport} data-viewport>
        <div className={styles.glow} data-glow aria-hidden />

        <div className={styles.captions}>
          <ul className={styles.labels}>
            {stage.surfaces.map((surface) => (
              <li key={surface.id} className={styles.label} data-surface-label>
                {surface.label}
              </li>
            ))}
          </ul>
          <div className={styles.bodies}>
            {stage.surfaces.map((surface) => (
              <p key={surface.id} className={styles.body} data-surface-body>
                {surface.body}
              </p>
            ))}
          </div>
        </div>

        <div className={styles.ruler} data-ruler aria-hidden>
          <span className={styles.rulerLine} />
          <span className={styles.rulerLabel}>
            <span data-ruler-size>390 × 844</span>
            <b data-ruler-bp>sm</b>
          </span>
        </div>

        <div className={styles.screen} data-screen>
          <div className={styles.title}>
            <h2 id="stage-title" className={`display ${styles.titleText}`} data-title-text>
              {stage.title[0]}
              <br />
              {stage.title[1]}
            </h2>
            <p className={styles.caption} data-caption>
              {stage.caption}
            </p>
          </div>

          <ul className={styles.pieces} aria-label="Products I’ve helped build">
            {COLLAGE.map(({ id, kind, Component }) => (
              <li key={id} className={styles.piece} data-piece data-id={id} style={pieceBoxStyle(kind)}>
                <span className="visually-hidden">{brands[id].name}</span>
                <div className={styles.pieceScale} aria-hidden>
                  <Component />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <Device />
      </div>
    </section>
  );
}
