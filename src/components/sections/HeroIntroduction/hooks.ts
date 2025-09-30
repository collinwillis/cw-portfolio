import { useState, useEffect, useCallback } from 'react';
import { useLenis } from 'lenis/react';
import { ViewportSize, AnimationProgress } from './types';
import { ANIMATION_CONFIG, DEFAULT_VIEWPORT } from './constants';
import { applyEasing } from './utils';

/**
 * Custom hook to manage viewport size with SSR safety
 */
export const useViewportSize = (): ViewportSize => {
  const [viewportSize, setViewportSize] = useState<ViewportSize>(DEFAULT_VIEWPORT);

  useEffect(() => {
    const updateViewportSize = () => {
      setViewportSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    // Set initial size
    updateViewportSize();

    // Listen for resize events
    window.addEventListener('resize', updateViewportSize);
    return () => window.removeEventListener('resize', updateViewportSize);
  }, []);

  return viewportSize;
};

/**
 * Custom hook to track component mount state for SSR safety
 */
export const useMountedState = (): boolean => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return isMounted;
};

/**
 * Custom hook to manage scroll-based animation progress
 */
export const useScrollAnimation = (sectionRef: React.RefObject<HTMLElement | null>): AnimationProgress => {
  const [progress, setProgress] = useState(0);
  const [taglineProgress, setTaglineProgress] = useState(0);

  const calculateProgress = useCallback((lenis: any) => {
    if (!sectionRef.current) return;

    const section = sectionRef.current;
    const sectionTop = section.offsetTop;
    const viewportHeight = window.innerHeight;
    const scrollY = lenis?.scroll || 0;

    // Calculate scroll-based progress with Jeton-like behavior
    const scrollStart = sectionTop - viewportHeight * 0.5; // Start animation much earlier for smooth entry
    const scrollDistance = viewportHeight * ANIMATION_CONFIG.SCROLL_DISTANCE_MULTIPLIER;
    const rawProgress = Math.max(0, Math.min(1, (scrollY - scrollStart) / scrollDistance));

    // Apply smooth easing
    const easedProgress = applyEasing(rawProgress);
    setProgress(easedProgress);

    // Taglines animation with better timing
    const taglineStart = ANIMATION_CONFIG.TAGLINE_START_THRESHOLD;
    const taglineRawProgress = Math.max(0, Math.min(1, (rawProgress - taglineStart) / (1 - taglineStart)));
    // Apply easing to taglines too for smoother motion
    const taglineProgressValue = applyEasing(taglineRawProgress);
    setTaglineProgress(taglineProgressValue);
  }, [sectionRef]);

  useLenis(calculateProgress);

  return { progress, taglineProgress };
};