import type { MetadataRoute } from 'next';
import { siteUrl } from '@/src/lib/url';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: new URL('/sitemap.xml', siteUrl).href };
}
