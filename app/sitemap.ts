import type { MetadataRoute } from 'next';
import { siteUrl } from '@/src/lib/url';

// The whole site is one page.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl.href }];
}
