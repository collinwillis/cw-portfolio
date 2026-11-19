# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Collin Willis's portfolio: a single scroll-driven page built with Next.js 15 (App Router), React 19, TypeScript, GSAP (ScrollTrigger, Flip) and Lenis. The concept: the page opens on a Mac lock screen, dissolves into a collage of the work, and then follows one small app from a phone to a browser window to a desktop window, before a quiet tools section and a contact section that closes under the same sky the page opened on.

Tone rules for this site: let the work speak. Collin's name is never the loudest thing on screen, copy is plain and specific, and nothing boasts. No résumé lines: no current employer or job title on the page, no "about me" statement; clients appear only as their products in the work.

## Commands

```bash
npm run dev          # Start dev server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

npm is the package manager (package-lock.json).

## Architecture

- `app/layout.tsx` – Mona Sans (variable, with width axis) via `next/font`, metadata, `SmoothScroll` provider and the `Island` nav.
- `app/page.tsx` – composes the sections in order.
- `app/globals.css` – design tokens (daybreak palette: azure, sky, sun, coral, paper, ink), type scale, `.display` headline style, reduced-motion rule.
- `src/content/site.ts` – **all copy, links, clients, notifications, tools**. Edit words here, not in components.
- `src/lib/gsap.ts` – registers ScrollTrigger and Flip once; import `gsap`, `Flip`, `ScrollTrigger` from here.
- `src/lib/hooks.ts` – `useIsoLayoutEffect`, `usePrefersReducedMotion`, `useNow`, `formatClock`, `formatLockDate`.
- `src/components/SmoothScroll.tsx` – Lenis driven by GSAP's ticker; Lenis scroll events call `ScrollTrigger.update`.
- `src/components/Island/` – the only chrome: a Dynamic Island pill that opens into the section menu.
- `src/components/ui/AppIcon.tsx` – app-icon tile for a brand (logo or glyph), plus the `today` demo app.
- `src/components/sections/`
  - `LockScreen/` – a macOS lock screen: the visitor's live date and time, product notifications as banners (top-right; under the clock on phones), and the account at the bottom (avatar from `profile.avatar`, initials until then). `Wallpaper.tsx` is a raw WebGL mesh-gradient shader (capped resolution, pauses off screen), also reused behind Contact. Has `margin-bottom: -100vh` so the stage sits underneath; on scroll it holds in place and dissolves, the way a Mac unlocks.
  - `Stage/` – the centerpiece, one sticky viewport inside a 700vh track driven by a single scrubbed timeline in `timeline.ts` (1 unit = 100vh of scroll; the phases are listed at the top of that file).
    - `widgets/` – the collage pieces: iOS widgets, browser tabs and a desktop window.
    - `device/Device.tsx` – one frame that is a phone, then a browser, then a desktop window. Its size, chrome and position all derive from a single `m` value (0 phone, 1 browser, 2 desktop) in `apply()`.
    - `device/TodayApp.tsx` – the demo app. Its layout is real CSS keyed off `data-bp` (sm/md/lg from the frame width) and `data-surface` (phone/web/desktop); GSAP Flip animates blocks between layouts.
  - `Tools/` – a sheet that slides up over the stage: grouped tool list plus a Matter.js pile of monochrome tiles that drops once the sheet has settled and falls behind the copy. Mouse drag on desktop; tap-to-flick on touch (no MouseConstraint on touch, so page scroll is never hijacked).
  - `Contact/` – message thread over the live wallpaper; sending opens a `mailto:` with the message prefilled (needs `profile.email`).

## Animation conventions

- Scroll animations are GSAP timelines with `scrollTrigger.scrub`, built inside `gsap.context()` in a layout effect and reverted on cleanup.
- Use CSS `position: sticky` for pinned sections (no ScrollTrigger `pin`), so nothing reflows.
- Staggered `fromTo` tweens only pre-render their first target: set starting states with `gsap.set()` and tween with `.to()`.
- Don't put a CSS animation and a GSAP tween on the same element and property; CSS entrance animations use `animation-fill-mode: backwards`.
- Derive complex state from one tweened number (like the device's `m`) so scrubbing backwards is exact.
- Cross-fading text never overlaps: the old copy clears before the new copy arrives.
- Viewport-dependent geometry is re-measured on ScrollTrigger's `refreshInit` and used through function-based tween values with `invalidateOnRefresh: true`.
- Every animated section respects `prefers-reduced-motion` (fades instead of movement, a static wallpaper frame, stepped device morphs, no physics).

## Styling

- CSS Modules per component; Tailwind v4 is imported for its reset only.
- Daybreak palette: azure sky with warm coral and gold light, on paper and ink. Azure is the one color for actions. No violet: in gradients, blue meets warm through a pale horizon tone, never directly (RGB blends of blue and warm turn purple). Client brand colors only appear inside their own product UI.
- Two voices: Mona Sans for Collin's words, the system UI font (`--font-ui`) for product UI (lock screen chrome, widgets, the phone, the demo app).
- Path alias `@/*` maps to the repo root (e.g. `@/src/lib/gsap`).
- Prettier: 120 char width, single quotes, 2-space indent, no trailing commas.
