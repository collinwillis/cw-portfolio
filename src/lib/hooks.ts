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

/**
 * The visitor's current time, refreshed every few seconds. Null during SSR
 * and the first client render, so hydration never mismatches.
 */
export function useNow(intervalMs = 5_000) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
}

/** 9:41, or 9:41 AM with the period. */
export function formatClock(date: Date, withPeriod = false) {
  const hours = date.getHours() % 12 || 12;
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const period = withPeriod ? (date.getHours() >= 12 ? ' PM' : ' AM') : '';
  return `${hours}:${minutes}${period}`;
}

/** Wednesday, November 19 */
export function formatLockDate(date: Date) {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}
