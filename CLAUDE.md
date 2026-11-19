# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Collin Willis's portfolio: a single scroll-driven page built with Next.js 15 (App Router), React 19, TypeScript, GSAP ScrollTrigger and Lenis. The concept is "the page behaves like a phone": it opens on a lock screen, unlocks into a home screen of client widgets, shrinks into a phone that walks one feature from design to the store, and ends on a message thread.

## Commands

```bash
npm run dev          # Start dev server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

npm is the package manager (package-lock.json).

## Architecture

- `app/layout.tsx` – Mona Sans (variable, with width axis) via `next/font`, metadata, `SmoothScroll` provider and the global `StatusBar`.
- `app/page.tsx` – composes the sections in order.
- `app/globals.css` – design tokens (colors, type scale, easing), base styles, `.display` type style, reduced-motion rule.
- `src/content/site.ts` – **all copy, links and client data**. Edit words here, not in components.
- `src/lib/gsap.ts` – registers ScrollTrigger once; import `gsap`/`ScrollTrigger` from here.
- `src/lib/hooks.ts` – `useIsoLayoutEffect`, `usePrefersReducedMotion`, `useLocalTime`.
- `src/lib/tone.ts` – tiny store for the status bar's light/dark ink.
- `src/components/SmoothScroll.tsx` – Lenis driven by GSAP's ticker; Lenis scroll events call `ScrollTrigger.update`.
- `src/components/StatusBar/` – fixed phone status bar. The Dynamic Island is the menu; the battery shows page progress. It flips ink by watching every `[data-tone="dark|light"]` element.
- `src/components/ui/AppIcon.tsx` – app-icon tile for a brand (logo or glyph).
- `src/components/sections/`
  - `LockScreen/` – hero. `Wallpaper.tsx` is a raw WebGL shader (capped resolution, pauses off screen). `NotificationStack.tsx` fans out on hover/tap. Has `margin-bottom: -100vh` so the stage sits underneath and is revealed as it scrolls away.
  - `Stage/` – the centerpiece, one sticky viewport inside a 650vh track driven by a single scrubbed timeline in `timeline.ts` (1 timeline unit = 100vh of scroll; the phases are documented at the top of that file). `widgets/` are the client widgets, `PhoneUI.tsx` is everything inside the phone (drawn at 390×844 points and scaled), `Artifacts.tsx` are the cards beside the phone on wide screens.
  - `About/` – statement with inline app icons; words light up as you scroll.
  - `Toolbox/` – Matter.js pile of app-icon tiles. Mouse drag on desktop; tap-to-flick on touch (no MouseConstraint on touch, so page scroll is never hijacked).
  - `Contact/` – message thread; sending opens a `mailto:` with the message prefilled (needs `profile.email`).

## Animation conventions

- Scroll animations are GSAP timelines with `scrollTrigger.scrub`, built inside `gsap.context()` in a layout effect and reverted on cleanup.
- Use CSS `position: sticky` for pinned sections (no ScrollTrigger `pin`), so nothing reflows.
- Staggered `fromTo` tweens only pre-render their first target: set starting states with `gsap.set()` and tween with `.to()`.
- Don't put a CSS animation and a GSAP tween on the same element and property; CSS entrance animations use `animation-fill-mode: backwards`.
- Geometry that depends on the viewport is read in function-based tween values with `invalidateOnRefresh: true`; the stage also re-measures on ScrollTrigger's `refreshInit`.
- Every animated section respects `prefers-reduced-motion` (fades instead of movement, a static wallpaper frame, no physics).

## Styling

- CSS Modules per component; Tailwind v4 is imported for its reset only.
- One brand color (`--ultramarine`); client brand colors only appear inside their own product UI.
- Two voices: Mona Sans for Collin's words, the system UI font (`--font-ui`) for product UI inside widgets, notifications and the phone.
- Path alias `@/*` maps to the repo root (e.g. `@/src/lib/gsap`).
- Prettier: 120 char width, single quotes, 2-space indent, no trailing commas.
