'use client';

import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';

/** useLayoutEffect on the client, useEffect on the server (silences SSR warnings). */
export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(callback: () => void) {
  const mql = window.matchMedia(REDUCED_QUERY);
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

/** True when the visitor asked the OS for less motion. False during SSR. */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false
  );
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_QUERY).matches;
}

function formatClock(date: Date, withPeriod: boolean) {
  const hours = date.getHours() % 12 || 12;
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const period = withPeriod ? (date.getHours() >= 12 ? ' PM' : ' AM') : '';
  return `${hours}:${minutes}${period}`;
}

/**
 * The visitor's local time, like a phone status bar shows it.
 * Renders an empty string on the server so hydration never mismatches.
 */
export function useLocalTime({ withPeriod = false }: { withPeriod?: boolean } = {}) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const tick = () => setTime(formatClock(new Date(), withPeriod));
    tick();
    const id = window.setInterval(tick, 10_000);
    return () => window.clearInterval(id);
  }, [withPeriod]);

  return time;
}
