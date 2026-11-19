'use client';

import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, Flip);
  // Mobile URL bars resize the viewport constantly; refreshing on every one of
  // those makes scrubbed timelines jump.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, Flip, ScrollTrigger };
