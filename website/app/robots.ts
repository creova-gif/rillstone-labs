import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://creova-gif.github.io/rillstone-labs';
const BASE = process.env.SITE_BASE_PATH ?? '';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${SITE_URL}${BASE}/sitemap.xml`,
  };
}
