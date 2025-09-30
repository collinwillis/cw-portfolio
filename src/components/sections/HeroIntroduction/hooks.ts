import { useState, useEffect, useCallback, useRef } from 'react';
import { useLenis } from 'lenis/react';
import { ViewportSize, AnimationProgress } from './types';
import { ANIMATION_CONFIG, DEFAULT_VIEWPORT } from './constants';
import { applyEasing } from './utils';

/**
 * Custom hook to manage viewport size with SSR safety and debouncing
 */
export const useViewportSize = (): ViewportSize => {
  const [viewportSize, setViewportSize] = useState<ViewportSize>(DEFAULT_VIEWPORT);
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const updateViewportSize = () => {
      // Clear existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Debounce resize events for better performance
      timeoutRef.current = setTimeout(() => {
        setViewportSize({
          width: window.innerWidth,
          height: window.innerHeight
        });
      }, 100);
    };

    // Set initial size immediately
    setViewportSize({
      width: window.innerWidth,
      height: window.innerHeight
    });

    // Listen for resize events
    window.addEventListener('resize', updateViewportSize);

    return () => {
      window.removeEventListener('resize', updateViewportSize);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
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
 * Custom hook to manage scroll-based animation progress with smooth performance
 */
export const useScrollAnimation = (sectionRef: React.RefObject<HTMLElement | null>): AnimationProgress => {
  const [progress, setProgress] = useState(0);
  const [taglineProgress, setTaglineProgress] = useState(0);
  const rafRef = useRef<number>();

  const calculateProgress = useCallback((lenis: any) => {
    if (!sectionRef.current) return;

    // Cancel any pending animation frame
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }

    // Use requestAnimationFrame for smooth 60fps animations
    rafRef.current = requestAnimationFrame(() => {
      const section = sectionRef.current;
      if (!section) return;

      const sectionTop = section.offsetTop;
      const viewportHeight = window.innerHeight;
      const scrollY = lenis?.scroll || 0;

      // Calculate scroll-based progress matching Jeton's timing
      const scrollStart = sectionTop;
      const scrollDistance = viewportHeight * ANIMATION_CONFIG.SCROLL_DISTANCE_MULTIPLIER;
      const rawProgress = Math.max(0, Math.min(1, (scrollY - scrollStart) / scrollDistance));

      // Apply smooth easing
      const easedProgress = applyEasing(rawProgress);

      // Only update state if values have changed (prevent unnecessary re-renders)
      if (Math.abs(easedProgress - progress) > 0.001) {
        setProgress(easedProgress);
      }

      // Taglines animation starts at 70% and completes quickly
      const taglineStart = ANIMATION_CONFIG.TAGLINE_START_THRESHOLD;
      const taglineRawProgress = Math.max(0, Math.min(1, (rawProgress - taglineStart) / (1 - taglineStart)));
      // Use linear for taglines to match Jeton's behavior
      const taglineProgressValue = taglineRawProgress;

      if (Math.abs(taglineProgressValue - taglineProgress) > 0.001) {
        setTaglineProgress(taglineProgressValue);
      }
    });
  }, [sectionRef, progress, taglineProgress]);

  useLenis(calculateProgress);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return { progress, taglineProgress };
};