// Animation configuration constants
export const ANIMATION_CONFIG = {
  SCROLL_DISTANCE_MULTIPLIER: 2.5, // Increased to match Jeton's longer scroll distance
  TAGLINE_START_THRESHOLD: 0.6, // Delayed tagline start
  SCALE_START: 2,
  SCALE_END: 0.5,
  TRANSITION_DURATION: '0s', // Instant for scroll-based animation
  TAGLINE_TRANSITION_DURATION: '0.4s', // Slightly slower for smoother feel
  EASING: 'cubic-bezier(0.215, 0.61, 0.355, 1)', // Jeton's easing curve
} as const;

// Viewport offset positions for snippet animations - closer to Jeton's positions
export const VIEWPORT_OFFSETS = [
  { x: -0.4, y: -0.4 },    // Snippet 1: Left and up (matches Jeton's translate)
  { x: 0.5, y: -0.42 },    // Snippet 2: Right and up
  { x: 0.4, y: 0.4 },      // Snippet 3: Right and down
  { x: -0.3, y: 0.4 },     // Snippet 4: Left and down
  { x: -0.45, y: -0.1 },   // Snippet 5: Left, slightly up
] as const;

// Z-index values for snippet layering
export const SNIPPET_Z_INDEXES = [5, 4, 2, 5, 3] as const;

// Tagline colors - Matching Jeton's exact colors
export const TAGLINE_COLORS = ['#34c771', '#477ee9', '#fb2d54'] as const;

// Default viewport size for SSR
export const DEFAULT_VIEWPORT = {
  width: 1920,
  height: 1080,
} as const;

// Cubic bezier easing parameters - smoother Jeton-style easing
export const CUBIC_BEZIER_PARAMS = {
  x1: 0.4,
  y1: 0,
  x2: 0.2,
  y2: 1,
} as const;