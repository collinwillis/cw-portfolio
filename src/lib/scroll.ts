'use client';

import type Lenis from 'lenis';

/**
 * The page's Lenis instance, for code that runs outside React (the jump
 * helper, timelines). SmoothScroll registers it once Lenis is ready.
 */
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis() {
  return instance;
}
