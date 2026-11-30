import { meta } from '@/src/content/site';

/**
 * The site's own address, for canonical links, link previews, the sitemap and
 * robots.txt. Server code only.
 *
 * - NEXT_PUBLIC_SITE_URL, when set, with https://: to try the site somewhere else.
 * - Otherwise a build on Vercel or CI, previews included, uses the real site's
 *   address (`meta.url` in site.ts), so every shared link points at it.
 * - The dev server, and a production build run locally to try it, use the
 *   local address.
 */
function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    if (!/^https?:\/\//.test(explicit)) {
      throw new Error(`NEXT_PUBLIC_SITE_URL needs its protocol, like https://… (got "${explicit}").`);
    }
    return new URL(explicit);
  }
  if (process.env.VERCEL || process.env.CI) return new URL(meta.url);
  return new URL(`http://localhost:${process.env.PORT || 3000}`);
}

export const siteUrl = resolveSiteUrl();
