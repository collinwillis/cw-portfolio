'use client';

import { useLenis } from 'lenis/react';
import { useRef } from 'react';
import { gsap } from '@/src/lib/gsap';
import { useIsoLayoutEffect, usePrefersReducedMotion } from '@/src/lib/hooks';
import { profile } from '@/src/content/site';
import NotificationStack from './NotificationStack';
import Wallpaper from './Wallpaper';
import styles from './LockScreen.module.css';

/**
 * The page opens on a lock screen: Collin's name where the clock would be.
 * Scrolling unlocks it; the sheet lifts away to reveal the home screen.
 */
export default function LockScreen() {
  const root = useRef<HTMLElement>(null);
  const unlock = useRef(0);
  const lenis = useLenis();
  const reducedMotion = usePrefersReducedMotion();

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => {
            unlock.current = self.progress;
          },
        },
      });

      tl.to('[data-shackle]', { y: -4, rotation: -22, transformOrigin: '100% 100%', duration: 0.08, ease: 'power2.out' }, 0)
        .to('[data-lock]', { opacity: 0, y: -10, duration: 0.1 }, 0.14)
        .to('[data-hint]', { opacity: 0, duration: 0.08 }, 0)
        .to(
          '[data-face]',
          {
            y: () => -window.innerHeight * (reducedMotion ? 0 : 0.14),
            scale: reducedMotion ? 1 : 0.95,
            opacity: 0,
            duration: 0.62,
            ease: 'power1.in',
          },
          0
        )
        .to(
          '[data-stack]',
          { y: () => -window.innerHeight * (reducedMotion ? 0 : 0.32), opacity: 0, duration: 0.5, ease: 'power1.in' },
          0
        )
        .to(
          el,
          {
            borderBottomLeftRadius: 44,
            borderBottomRightRadius: 44,
            scale: reducedMotion ? 1 : 0.94,
            duration: 1,
          },
          0
        );
    }, el);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={root} id="top" className={styles.lock} data-tone="dark" aria-label="Introduction">
      <Wallpaper className={styles.wallpaper} unlockRef={unlock} />
      <div className={styles.grain} aria-hidden />

      <div className={styles.face}>
        <span className={styles.lockWrap} data-lock>
          <svg className={styles.lockGlyph} viewBox="0 0 24 30" width="20" height="25" aria-hidden>
            <path
              data-shackle
              d="M6.5 13V9a5.5 5.5 0 0 1 11 0v4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <rect x="3" y="12.5" width="18" height="15" rx="4.5" fill="currentColor" />
          </svg>
        </span>
        <div data-face className={styles.faceInner}>
          <p className={styles.role}>{profile.roleLine}</p>
          <h1 className={styles.name}>
            <span>Collin</span>
            <span>Willis</span>
          </h1>
        </div>
      </div>

      <div className={styles.stackRow} data-stack>
        <NotificationStack />
      </div>

      <button
        type="button"
        className={styles.hint}
        data-hint
        onClick={() => lenis?.scrollTo('#work', { duration: 2.4 })}
      >
        <span className={styles.hintText}>Scroll to unlock</span>
        <span className={styles.homeBar} aria-hidden />
      </button>
    </section>
  );
}
