# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm run dev` - Start development server with turbopack (runs on http://localhost:3000)
- `npm run build` - Build the application for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint for code quality checks

## Project Architecture

This is a Next.js 15 portfolio website using the App Router architecture with TypeScript and Tailwind CSS.

### Tech Stack
- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS v4 with CSS-based configuration
- **UI Components**: shadcn/ui (New York style)
- **Icons**: Lucide React
- **Fonts**: Inter (Google Fonts) for clean, modern typography
- **Animation**: Framer Motion for smooth interactions
- **Package Manager**: Bun (based on bun.lock presence)

### Directory Structure
- `app/` - Next.js App Router pages and layouts
  - `layout.tsx` - Root layout with font configuration
  - `page.tsx` - Homepage
  - `globals.css` - Global styles and Tailwind configuration
- `components/` - React components
  - `ui/` - shadcn/ui components (button, etc.)
- `lib/` - Utility functions
  - `utils.ts` - Contains `cn()` utility for className merging
- `references/` - Design system and reference materials
- `public/` - Static assets

### Component System
- Uses shadcn/ui component library configured in `components.json`
- Path aliases configured: `@/components`, `@/lib/utils`, `@/components/ui`
- CSS variables enabled for theming
- Base color: neutral

### TypeScript Configuration
- Strict mode enabled
- Path alias `@/*` maps to project root
- Next.js plugin enabled for enhanced TypeScript support

### Development Notes
- Uses turbopack for faster development builds (runs on port 3002 if 3000 is occupied)
- ESLint configured with Next.js recommended rules and TypeScript support
- Tailwind CSS v4 with CSS-based configuration (@theme directive in globals.css)
- PostCSS configured with @tailwindcss/postcss plugin
- Custom design system with coral/orange primary colors and Inter typography