# cw-portfolio

Collin Willis's portfolio: one scroll-driven page. It opens on a Mac lock screen under a live morning sky, unlocks into the work, follows one small demo app from a phone to a browser to a Mac, and ends on a conversation under the same sky.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # ESLint
```

## Deploy it

Builds on Vercel or CI link to the real site, https://www.collinwillis.dev (`meta.url` in `src/content/site.ts`), from canonical links, link previews, robots.txt and the sitemap. Set `NEXT_PUBLIC_SITE_URL` (with https://) to try the site at another address.

## Edit it

- Words, links, clients and the work index live in `src/content/site.ts`. Empty values (email, links, avatar, built lines) render nothing.
- Timing lives in `src/lib/beats.ts`.
- `CLAUDE.md` explains how the page fits together and the conventions to keep.

Built with Next.js, React, TypeScript, GSAP (ScrollTrigger) and Lenis. The type is Mona Sans (SIL Open Font License).
