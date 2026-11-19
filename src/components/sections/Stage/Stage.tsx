'use client';

import { useRef } from 'react';
import { gsap } from '@/src/lib/gsap';
import { useIsoLayoutEffect, usePrefersReducedMotion } from '@/src/lib/hooks';
import { brands, stage } from '@/src/content/site';
import Artifacts from './Artifacts';
import PhoneUI from './PhoneUI';
import { buildStageTimeline } from './timeline';
import { COLLAGE, widgetBoxStyle } from './widgets/Widgets';
import styles from './Stage.module.css';

/**
 * The centerpiece: client widgets fly onto a home screen, the screen shrinks
 * into a phone, and one feature goes from design to the store.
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
      {/* Scroll anchors and status bar tone ranges, in units of the track */}
      <span id="work" className={styles.marker} style={{ top: '240vh' }} />
      <span id="process" className={styles.marker} style={{ top: '402vh' }} />
      <span className={styles.marker} data-tone="light" style={{ top: '100vh', height: '190vh' }} />
      <span className={styles.marker} data-tone="dark" style={{ top: '290vh', bottom: 0 }} />

      <div className={styles.viewport} data-viewport>
        <div className={styles.copy}>
          <p className={styles.intro} data-intro>
            {stage.processIntro}
          </p>
          <ol className={styles.stepList}>
            {stage.steps.map((step, i) => (
              <li key={step.title} className={styles.stepLabel} data-step-label>
                <span className={styles.stepNumber}>{String(i + 1).padStart(2, '0')}</span>
                {step.title}
              </li>
            ))}
          </ol>
          <div className={styles.stepBodies}>
            {stage.steps.map((step) => (
              <p key={step.title} className={styles.stepBody} data-step-body>
                {step.body}
              </p>
            ))}
          </div>
        </div>

        <div className={styles.artifacts}>
          <Artifacts />
        </div>

        <div className={styles.bezel} data-bezel aria-hidden />

        <div className={styles.screen} data-screen>
          <div className={styles.title}>
            <h2 id="stage-title" className={`display ${styles.titleText}`} data-title-text>
              Software for
              <br />
              millions
            </h2>
            <p className={styles.caption} data-caption>
              {stage.caption}
            </p>
          </div>

          <ul className={styles.widgets} aria-label="Products I’ve helped build">
            {COLLAGE.map(({ id, size, Component }) => (
              <li key={id} className={styles.widget} data-widget data-id={id} style={widgetBoxStyle(size)}>
                <span className="visually-hidden">{brands[id].name}</span>
                <div className={styles.widgetScale} aria-hidden>
                  <Component />
                </div>
              </li>
            ))}
          </ul>

          <div className={styles.phoneMount} data-phone>
            <PhoneUI />
          </div>
        </div>
      </div>
    </section>
  );
}
