/**
 * Keeps the browser's own chrome (the Android toolbar, Safari's tinted bar)
 * in the color of the page's top edge, right under it. Shared by server and
 * client code (no 'use client'), so the layout's first paint takes its sky
 * from here too.
 */

let current = '';

export function setThemeColor(color: string) {
  if (color === current || typeof document === 'undefined') return;
  current = color;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach(meta => {
    meta.content = color;
  });
}

/**
 * The page's top edge in each of its colors, measured while the sky drifts on phones, tablets and desktops: the
 * lock screen's sky, paper, and the sky again under Contact ('dusk'), a little lighter there.
 */
export const THEME = {
  sky: '#2b62c9',
  paper: '#f6f5f2',
  dusk: '#3e78d9',
};
