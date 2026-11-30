'use client';

import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';

export { formatClock, formatLockDate, formatMenuDate } from './clock';

/** useLayoutEffect on the client, useEffect on the server (silences SSR warnings). */
export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(callback: () => void) {
  const mql = window.matchMedia(REDUCED_QUERY);
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

/**
 * True when the visitor asked the OS for less motion. False during SSR and hydration, so an effect that builds
 * animation reads the setting itself (`prefersReducedMotion()`) and keeps this as its dependency, to rebuild when
 * the setting changes. Built from this value, a reduced-motion visitor would see full motion until hydration ends.
 */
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

/**
 * The visitor's current time. It ticks on the minute, so every clock on the
 * page (lock screen, phone, menu bar, messages) turns over at the same moment.
 * Null during SSR and the first client render, so hydration never mismatches.
 */
export function useNow() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const date = new Date();
      setNow(date);
      const untilNextMinute = 60_000 - (date.getSeconds() * 1000 + date.getMilliseconds());
      timer = window.setTimeout(tick, untilNextMinute + 20);
    };
    const onVisibility = () => {
      if (document.hidden) return;
      window.clearTimeout(timer);
      tick();
    };
    tick();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return now;
}
