'use client';

import { ReactLenis, useLenis, type LenisRef } from 'lenis/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { at, BEAT } from '@/src/lib/beats';
import { gsap, ScrollTrigger } from '@/src/lib/gsap';
import { prefersReducedMotion, usePrefersReducedMotion } from '@/src/lib/hooks';
import { keepPlace, refreshInPlace } from '@/src/lib/place';
import { setLenis } from '@/src/lib/scroll';
import { setThemeColor, THEME } from '@/src/lib/theme';

/**
 * Lenis drives the scroll; GSAP's ticker drives Lenis, so every scrubbed
 * ScrollTrigger timeline reads the same scroll value on the same frame.
 * Anchors are off: every in-page link is handled by src/lib/jump.ts.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.085,
        smoothWheel: !reducedMotion,
        wheelMultiplier: 0.9,
        anchors: false,
      }}
    >
      <ScrollTriggerBridge />
      {children}
    </ReactLenis>
  );
}

function ScrollTriggerBridge() {
  const lenis = useLenis(() => ScrollTrigger.update());
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    setLenis(lenis ?? null);
    return () => setLenis(null);
  }, [lenis]);

  // A resized window or a rotated phone stays at the same moment of the story.
  useEffect(() => keepPlace(), []);

  // The browser's own chrome takes the color of the page's top edge, right under it: the sky while the page is
  // locked, paper once the light has crossed that edge, and the sky again once Contact reaches it. One owner reads
  // it from the scroll position, so no two triggers race on a jump. A page off the story (not found) is paper.
  useEffect(() => {
    const contact = document.getElementById('contact');
    if (!contact) {
      setThemeColor(THEME.paper);
      return;
    }
    const contactTop = ScrollTrigger.create({ trigger: contact, start: 'top top' });
    const reduced = prefersReducedMotion();
    // How far through the unlock the light crosses the top edge. The sunrise gets there a little sooner on portrait
    // screens; under reduced motion the lock fades evenly to paper from 0.35 to the cut, and is halfway at 0.52.
    const lit = () => {
      if (reduced) return 0.52;
      const portrait = gsap.utils.clamp(0, 1, (1.2 - window.innerWidth / window.innerHeight) / 0.4);
      return 0.43 - 0.04 * portrait;
    };
    const sync = (y: number) => {
      if (y < at(BEAT.unlockEnd * lit())) setThemeColor(THEME.sky);
      else setThemeColor(y >= contactTop.start ? THEME.dusk : THEME.paper);
    };
    const page = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: self => sync(self.scroll()),
      onRefresh: self => sync(self.scroll()),
    });
    return () => {
      page.kill();
      contactTop.kill();
    };
  }, [reducedMotion]);

  useEffect(() => {
    const refresh = () => refreshInPlace();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  return null;
}
