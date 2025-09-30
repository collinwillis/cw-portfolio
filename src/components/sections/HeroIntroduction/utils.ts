import { CUBIC_BEZIER_PARAMS, VIEWPORT_OFFSETS } from './constants';
import { Transform, ViewportSize, SnippetData } from './types';

/**
 * Cubic bezier easing function for smooth animations
 */
export const cubicBezier = (x1: number, y1: number, x2: number, y2: number, t: number): number => {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  
  function sampleCurveX(t: number) {
    return ((ax * t + bx) * t + cx) * t;
  }
  
  function sampleCurveY(t: number) {
    return ((ay * t + by) * t + cy) * t;
  }
  
  function solveCurveX(x: number) {
     let t0, t1, t2, x2, d2, i;
     
     for (t2 = x, i = 0; i < 8; i++) {
       x2 = sampleCurveX(t2) - x;
       if (Math.abs(x2) < 1e-6) return t2;
       d2 = (3 * ax * t2 + 2 * bx) * t2 + cx;
       if (Math.abs(d2) < 1e-6) break;
       t2 = t2 - x2 / d2;
     }
    
    t0 = 0;
    t1 = 1;
    t2 = x;
    
    if (t2 < t0) return t0;
    if (t2 > t1) return t1;
    
    while (t0 < t1) {
      x2 = sampleCurveX(t2);
      if (Math.abs(x2 - x) < 1e-6) return t2;
      if (x > x2) t0 = t2;
      else t1 = t2;
      t2 = (t1 - t0) * 0.5 + t0;
    }
    
    return t2;
  }
  
  return sampleCurveY(solveCurveX(t));
};

/**
 * Calculate snippet transform using viewport-relative positioning
 * with responsive adjustments for different screen sizes
 */
export const getSnippetTransform = (
  snippets: SnippetData[],
  snippet: SnippetData,
  progress: number,
  viewportSize: ViewportSize,
  isMounted: boolean
): Transform => {
  if (!isMounted) return { x: 0, y: 0 };

  const { width: vw, height: vh } = viewportSize;
  const index = snippets.indexOf(snippet);

  // Determine if mobile, tablet, or desktop
  const isMobile = vw <= 767;
  const isTablet = vw > 767 && vw <= 1024;

  // Responsive starting positions
  let startPositions: { x: number; y: number }[];

  // Calculate card dimensions to ensure they start fully off-screen
  // Add card width/height to the offset to ensure complete off-screen positioning
  const cardWidthOffset = 120; // Half of max card width (~240px)
  const cardHeightOffset = 70; // Half of max card height (~140px)

  if (isMobile) {
    // Mobile: Cards start completely off-screen with buffer
    startPositions = [
      { x: -(vw * 0.5 + cardWidthOffset), y: -(vh * 0.5 + cardHeightOffset) },    // Left top
      { x: (vw * 0.5 + cardWidthOffset), y: -(vh * 0.5 + cardHeightOffset) },     // Right top
      { x: (vw * 0.5 + cardWidthOffset), y: (vh * 0.5 + cardHeightOffset) },      // Right bottom
      { x: -(vw * 0.5 + cardWidthOffset), y: (vh * 0.5 + cardHeightOffset) },     // Left bottom
      { x: -(vw * 0.5 + cardWidthOffset * 1.5), y: 0 },                           // Far left center
    ];
  } else if (isTablet) {
    // Tablet: Cards start off viewport edges with buffer
    startPositions = [
      { x: -(vw * 0.5 + cardWidthOffset), y: -(vh * 0.5 + cardHeightOffset) },
      { x: (vw * 0.5 + cardWidthOffset), y: -(vh * 0.5 + cardHeightOffset) },
      { x: (vw * 0.5 + cardWidthOffset * 1.2), y: (vh * 0.5 + cardHeightOffset) },
      { x: -(vw * 0.5 + cardWidthOffset), y: (vh * 0.5 + cardHeightOffset * 1.2) },
      { x: -(vw * 0.5 + cardWidthOffset * 1.5), y: -(vh * 0.15) },
    ];
  } else {
    // Desktop: Use viewport-relative positioning to ensure off-screen start
    // Cards should start at least half viewport + card size away
    startPositions = [
      { x: -(vw * 0.5 + cardWidthOffset * 1.5), y: -(vh * 0.5 + cardHeightOffset) },     // Left top
      { x: (vw * 0.5 + cardWidthOffset * 1.5), y: -(vh * 0.5 + cardHeightOffset * 1.2) }, // Right top
      { x: (vw * 0.5 + cardWidthOffset * 2), y: (vh * 0.5 + cardHeightOffset * 1.5) },    // Right bottom
      { x: -(vw * 0.5 + cardWidthOffset * 1.2), y: (vh * 0.5 + cardHeightOffset * 1.5) }, // Left bottom
      { x: -(vw * 0.5 + cardWidthOffset * 1.8), y: -(vh * 0.05) },                        // Far left center
    ];
  }

  const startPos = startPositions[index] || { x: 0, y: 0 };

  // Smooth eased animation to center
  const easedProgress = progress; // Already eased in the hook
  const x = startPos.x * (1 - easedProgress);
  const y = startPos.y * (1 - easedProgress);

  return { x, y };
};

/**
 * Apply cubic bezier easing with default parameters
 */
export const applyEasing = (progress: number): number => {
  const { x1, y1, x2, y2 } = CUBIC_BEZIER_PARAMS;
  return cubicBezier(x1, y1, x2, y2, progress);
};