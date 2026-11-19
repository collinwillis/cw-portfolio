'use client';

import { useSyncExternalStore } from 'react';

/**
 * Which kind of surface sits under the status bar right now, so the bar can
 * flip its ink between white (on ultramarine) and ink (on paper).
 */
export type Tone = 'dark' | 'light';

let current: Tone = 'dark';
const listeners = new Set<() => void>();

export const toneStore = {
  get: () => current,
  set(next: Tone) {
    if (next === current) return;
    current = next;
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useTone() {
  return useSyncExternalStore(toneStore.subscribe, toneStore.get, () => 'dark' as Tone);
}
