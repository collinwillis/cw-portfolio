// Animation configuration constants
export const ANIMATION_CONFIG = {
  SCROLL_DISTANCE_MULTIPLIER: 1.8,
  TAGLINE_START_THRESHOLD: 0.5,
  SCALE_START: 2,
  SCALE_END: 0.5,
  TRANSITION_DURATION: '0.1s',
  TAGLINE_TRANSITION_DURATION: '0.3s',
  EASING: 'ease-out',
} as const;

// Viewport offset positions for snippet animations
export const VIEWPORT_OFFSETS = [
  { x: -0.6, y: -0.4 },    // Snippet 1: Left and up
  { x: 0.6, y: -0.45 },    // Snippet 2: Right and up
  { x: 0.65, y: 0.5 },     // Snippet 3: Right and down
  { x: -0.55, y: 0.55 },   // Snippet 4: Left and down
  { x: -0.5, y: -0.1 },    // Snippet 5: Left, slightly up
] as const;

// Z-index values for snippet layering
export const SNIPPET_Z_INDEXES = [5, 4, 2, 5, 3] as const;

// Tagline colors - Developer portfolio theme
export const TAGLINE_COLORS = ['#0070f3', '#7c3aed', '#059669'] as const;

// Default viewport size for SSR
export const DEFAULT_VIEWPORT = {
  width: 1920,
  height: 1080,
} as const;

// Cubic bezier easing parameters
export const CUBIC_BEZIER_PARAMS = {
  x1: 0.2,
  y1: 0,
  x2: 0,
  y2: 1,
} as const;