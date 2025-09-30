# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a personal portfolio website built with Next.js 15, React 19, TypeScript, and Tailwind CSS v4. The project features scroll-based animations powered by Lenis smooth scrolling and Framer Motion.

## Commands

### Development
```bash
npm run dev          # Start dev server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

Note: The project uses `npm` as the package manager (package-lock.json is present).

## Architecture

### Directory Structure

- `/app` - Next.js App Router pages and layouts
  - `layout.tsx` - Root layout with Lenis smooth scroll wrapper and Geist font configuration
  - `page.tsx` - Homepage assembling section components
  - `globals.css` - Global styles and Tailwind directives

- `/src/components/sections` - Main page sections
  - Components are organized by section with modular subdirectories
  - Each complex section follows a component-feature structure with:
    - Main component file
    - `/components` - Sub-components
    - `hooks.ts` - Custom React hooks
    - `utils.ts` - Helper functions
    - `types.ts` - TypeScript interfaces
    - `constants.ts` - Configuration constants
    - `data.tsx` - Static content data
    - `.module.css` - CSS Modules for styling

- `/public` - Static assets (images, SVGs, videos)

### Key Architectural Patterns

**Scroll Animation System:**
The project uses Lenis for smooth scrolling (configured in root layout with `lerp: 0.1, duration: 1.2`). Complex scroll-driven animations are implemented in the `HeroIntroduction` section using:
- `useLenis` hook from lenis/react for scroll progress tracking
- Custom `useScrollAnimation` hook that calculates progress based on section position
- Viewport-aware transforms calculated in `utils.ts` with easing functions
- SSR-safe hooks (`useMountedState`, `useViewportSize`) to prevent hydration issues

**Component Structure:**
- Client components are marked with `'use client'` directive
- Heavy use of React.memo, useMemo, and useCallback for performance optimization
- TypeScript strict mode enabled
- CSS Modules for component-scoped styling

**Path Aliases:**
- `@/*` maps to root directory (configured in tsconfig.json)

### Styling

- **Tailwind CSS v4** with PostCSS
- **CSS Modules** for component-specific styles with complex animations
- Prettier configuration: 120 char width, single quotes, 2-space tabs, no trailing commas

### TypeScript Configuration

- Target: ES2017
- Strict mode enabled
- Module resolution: bundler
- Path alias: `@/*` → root directory

## Development Notes

- The project uses React 19 and Next.js 15 (latest stable versions)
- Smooth scrolling is globally enabled via ReactLenis wrapper in root layout
- Animation-heavy components are optimized with memoization patterns
- All viewport-dependent calculations are SSR-safe
