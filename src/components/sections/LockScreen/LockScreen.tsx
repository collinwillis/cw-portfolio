'use client';

import { useRef } from 'react';
import Avatar from '@/src/components/ui/Avatar';
import { BEAT, unitPx } from '@/src/lib/beats';
import { gsap } from '@/src/lib/gsap';
import {
  formatClock,
  formatLockDate,
  prefersReducedMotion,
  useIsoLayoutEffect,
  useNow,
  usePrefersReducedMotion,
} from '@/src/lib/hooks';
import { setIslandLocked } from '@/src/lib/island';
import { unlock as playUnlock } from '@/src/lib/jump';
import { a11y, lock, profile } from '@/src/content/site';
import NotificationStack from './NotificationStack';
import Wallpaper from './Wallpaper';
import styles from './LockScreen.module.css';

/** When each part of the lock screen has left, as the unlock begins (fractions of the lock timeline). */
const GONE = { banners: 0.28, account: 0.32, clock: 0.42 };
/** Past this the controls are all but invisible, so they leave the tab order. */
const INERT = 0.3;
/** Under reduced motion there's no sunrise: the sky fades to paper from here, and is gone by the cut. */
const FADE_TO_PAPER = 0.35;

/**
 * The page opens on a Mac lock screen: the visitor's own date and time, a
 * notification from the work arriving, and the account at the bottom.
 * Scrolling unlocks it as a sunrise: the light blooms from the sun until the
 * whole sky is paper, then the layer dissolves into the page underneath as
 * the title rises.
 *
 * Before hydration, an inline script (app/page.tsx) writes the time and sets
 * data-ready, which starts the entrance. Until this component's timeline is
 * built, the lock screen sits in the page's flow, so a slow or failed script
 * never leaves an opaque layer over the page.
 *
 * The entrance is CSS and the unlock is GSAP, and they never write the same
 * property: the entrance animates the date, the clock, each account element
 * and each banner, while the unlock moves their containers and sets --fade,
 * which those elements' resting opacity reads (its default is declared in
 * CSS). An entrance still playing as the visitor scrolls ends exactly on the
 * unlock's value, and since every tween states where it starts, no refresh
 * or revert can make one start from a half-played entrance.
 */
export default function LockScreen() {
  const root = useRef<HTMLElement>(null);
  const unlock = useRef(0);
  const now = useNow();
  const reducedMotion = usePrefersReducedMotion();

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const html = document.documentElement;
    const move = !prefersReducedMotion();
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const banners = el.querySelector<HTMLElement>('[data-banners]');

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          start: 0,
          end: () => unitPx() * BEAT.unlockEnd,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: self => {
            const p = self.progress;
            // Under reduced motion the sky stays still and the lock simply fades to paper.
            unlock.current = move ? p : 0;
            setIslandLocked(p < BEAT.cut);
            // Once the sunrise starts, the live sky shows in full even if it was still fading in.
            el.toggleAttribute('data-unlocking', p > 0);
            // Faded controls leave the tab order and the accessibility tree: the banners once
            // they're gone, everything once the account is all but gone too.
            if (banners) banners.inert = p >= GONE.banners;
            el.inert = p >= INERT;
          },
        },
      });

      tl.fromTo(
        q('[data-clock]'),
        { y: 0, opacity: 1, ...(move && { filter: 'blur(0px)' }) },
        {
          y: move ? -32 : 0,
          opacity: 0,
          ...(move && { filter: 'blur(6px)' }),
          duration: GONE.clock,
          ease: 'power1.in',
        },
        0
      )
        // The account lifts as one, and each frosted element fades itself, so its backdrop blur survives the fade.
        .fromTo(
          q('[data-account]'),
          { y: 0, '--fade': 1 },
          { y: move ? 20 : 0, '--fade': 0, duration: GONE.account, ease: 'power1.in' },
          0
        )
        .fromTo(
          banners,
          { x: 0, '--fade': 1 },
          { x: move ? 48 : 0, '--fade': 0, duration: GONE.banners, ease: 'power1.in' },
          0
        );

      if (move) {
        tl.to(q('[data-wallpaper]'), { scale: 1.07, duration: BEAT.unlockEnd }, 0)
          // The grain belongs to the sky: it's gone by the time the light has covered the screen.
          .to(q('[data-grain]'), { opacity: 0, duration: 0.2 }, BEAT.paper - 0.2)
          // Without WebGL, a CSS bloom carries the sunrise instead, on the live sky's beats: the light gathers
          // at the sun, then its front (--bloom) moves out at an even pace and paper reaches the farthest
          // corner at the cut, as the layer finishes dissolving.
          .fromTo(q('[data-bloom]'), { opacity: 0 }, { opacity: 1, duration: 0.08, ease: 'sine.inOut' }, 0)
          .fromTo(q('[data-bloom]'), { '--bloom': 0 }, { '--bloom': 1, duration: BEAT.cut - 0.08 }, 0.08)
          // As the light covers the last of the screen, the layer dissolves into the paper behind it
          // while the title rises. Paper over paper, so all that visibly goes is the last of the light.
          .to(el, { autoAlpha: 0, duration: BEAT.cut - BEAT.paper }, BEAT.paper);
      } else {
        // autoAlpha, so scrolling back restores visibility too.
        tl.to(el, { autoAlpha: 0, duration: BEAT.cut - FADE_TO_PAPER }, FADE_TO_PAPER);
      }
      tl.set({}, {}, BEAT.unlockEnd);
    }, el);
    // From here the lock screen is a fixed layer the scroll unlocks.
    html.dataset.motion = '';
    return () => {
      ctx.revert();
      el.removeAttribute('data-unlocking');
      el.inert = false;
      el.querySelector<HTMLElement>('[data-banners]')?.removeAttribute('inert');
      delete html.dataset.motion;
    };
  }, [reducedMotion]);

  return (
    <section
      ref={root}
      id="top"
      className={styles.lock}
      aria-label={a11y.lockScreen}
      data-lock
      suppressHydrationWarning
    >
      <div className={styles.wallpaper} data-wallpaper>
        <Wallpaper className={styles.canvas} unlockRef={unlock} />
        <div className={styles.bloom} data-bloom aria-hidden />
        <div className={styles.grain} data-grain aria-hidden />
      </div>

      <div className={styles.clockBlock} data-clock aria-hidden>
        <p className={styles.date} data-lock-date suppressHydrationWarning>
          {now ? formatLockDate(now) : ''}
        </p>
        <p className={styles.clock} data-lock-clock suppressHydrationWarning>
          {now ? formatClock(now) : ''}
        </p>
      </div>

      <div className={styles.banners} data-banners>
        <NotificationStack />
      </div>

      <div className={styles.account} data-account>
        <Avatar size={76} className={styles.avatar} />
        {/* The page's heading is the visually hidden h1 in app/page.tsx */}
        <p className={styles.name} aria-hidden>
          {profile.name}
        </p>
        <button type="button" className={styles.field} onClick={playUnlock} data-unlock>
          <span className={styles.pointerLabel}>{lock.unlock}</span>
          <span className={styles.touchLabel}>{lock.unlockTouch}</span>
          <span className={styles.go} aria-hidden>
            <svg viewBox="0 0 16 16" width="12" height="12">
              <path
                d="M3.5 8h9M8.5 4l4 4-4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>
      </div>
    </section>
  );
}
