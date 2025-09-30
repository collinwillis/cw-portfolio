// Animation configuration constants - Match Jeton's exact timing
export const ANIMATION_CONFIG = {
  SCROLL_DISTANCE_MULTIPLIER: 1.4,    // Complete in 140vh of scroll for tighter animation
  TAGLINE_START_THRESHOLD: 0.5,       // Taglines start at 50% progress for smooth blending
  SCALE_START: 2,                     // Initial title scale
  SCALE_END: 0.5,                     // Final title scale
  TRANSITION_DURATION: '0s',          // Instant for scroll-based
  TAGLINE_TRANSITION_DURATION: '0s',  // Instant for scroll-based
  EASING: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', // Match Jeton's easing
} as const;

// Z-index values for proper layering - American Airlines on top
export const SNIPPET_Z_INDEXES = [5, 4, 3, 2, 1] as const;

// Tagline colors - Professional gradient
export const TAGLINE_COLORS = ['#34c771', '#477ee9', '#fb2d54'] as const;

// Default viewport size for SSR
export const DEFAULT_VIEWPORT = {
  width: typeof window !== 'undefined' ? window.innerWidth : 1920,
  height: typeof window !== 'undefined' ? window.innerHeight : 1080,
} as const;

// Jeton's cubic bezier easing parameters
export const CUBIC_BEZIER_PARAMS = {
  x1: 0.25,
  y1: 0.46,
  x2: 0.45,
  y2: 0.94,
} as const;