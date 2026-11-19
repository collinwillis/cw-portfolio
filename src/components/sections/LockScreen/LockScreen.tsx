'use client';

import { useLenis } from 'lenis/react';
import { useRef } from 'react';
import { gsap } from '@/src/lib/gsap';
import { formatClock, formatLockDate, useIsoLayoutEffect, useNow, usePrefersReducedMotion } from '@/src/lib/hooks';
import { profile } from '@/src/content/site';
import NotificationStack from './NotificationStack';
import Wallpaper from './Wallpaper';
import styles from './LockScreen.module.css';

/**
 * The page opens on a Mac lock screen: the visitor's own date and time, a few
 * notifications from the work, and the account at the bottom. Scrolling
 * unlocks it the way a Mac does: the lock screen dissolves into what's behind.
 */
export default function LockScreen() {
  const root = useRef<HTMLElement>(null);
  const unlock = useRef(0);
  const lenis = useLenis();
  const now = useNow();
  const reducedMotion = usePrefersReducedMotion();

  const open = () => lenis?.scrollTo('#work', { duration: 2.6, easing: (t) => 1 - Math.pow(1 - t, 4) });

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
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            unlock.current = self.progress;
          },
        },
      });

      // Hold the lock screen in place while it dissolves.
      tl.fromTo(el, { y: 0 }, { y: () => window.innerHeight, duration: 1 }, 0)
        .to(
          '[data-clock]',
          { y: reducedMotion ? 0 : -32, opacity: 0, filter: 'blur(6px)', duration: 0.42, ease: 'power1.in' },
          0
        )
        .to('[data-account]', { y: reducedMotion ? 0 : 20, opacity: 0, duration: 0.32, ease: 'power1.in' }, 0)
        .to('[data-banners]', { x: reducedMotion ? 0 : 48, opacity: 0, duration: 0.28, ease: 'power1.in' }, 0)
        .to('[data-wallpaper]', { scale: reducedMotion ? 1 : 1.07, duration: 1 }, 0)
        .to(el, { autoAlpha: 0, duration: 0.55, ease: 'power1.inOut' }, 0.42);
    }, el);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={root} id="top" className={styles.lock} aria-labelledby="intro">
      <div className={styles.wallpaper} data-wallpaper>
        <Wallpaper className={styles.canvas} unlockRef={unlock} />
        <div className={styles.grain} aria-hidden />
      </div>

      <div className={styles.clockBlock} data-clock aria-hidden>
        <p className={styles.date} data-ready={now ? '' : undefined}>
          {now ? formatLockDate(now) : ' '}
        </p>
        <p className={styles.clock} data-ready={now ? '' : undefined}>
          {now ? formatClock(now) : ' '}
        </p>
      </div>

      <div className={styles.banners} data-banners>
        <NotificationStack />
      </div>

      <div className={styles.account} data-account>
        {profile.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.avatar} src={profile.avatar} alt="" width={76} height={76} />
        ) : (
          <span className={styles.avatar} aria-hidden>
            {profile.initials}
          </span>
        )}
        <h1 id="intro" className={styles.identity}>
          <span className={styles.name}>{profile.name}</span>
          <span className="visually-hidden">, </span>
          <span className={styles.role}>{profile.title}</span>
        </h1>
        <button type="button" className={styles.field} onClick={open}>
          Scroll to unlock
          <span className={styles.go} aria-hidden>
            <svg viewBox="0 0 16 16" width="12" height="12">
              <path d="M3.5 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
      </div>
    </section>
  );
}
