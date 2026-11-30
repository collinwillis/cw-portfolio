'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  // Mobile URL bars resize the viewport constantly; refreshing on every one of
  // those makes scrubbed timelines jump. Once the page is running, src/lib/place.ts
  // takes over refreshing on resize, so the visitor keeps their place.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger };
