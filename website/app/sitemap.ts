import type { MetadataRoute } from 'next';

// Canonical origin is env-driven: the product domain is not yet registered
// (see docs/rebrand/12_OUTSTANDING_DECISIONS.md). Defaults to the GitHub
// Pages project site for this repository.
export const dynamic = 'force-static';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://creova-gif.github.io/rillstone-labs';
const BASE = process.env.SITE_BASE_PATH ?? '';

const routes = [
  '',
  '/rillfield',
  '/farmmantle',
  '/cropstall',
  '/pricing',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${SITE_URL}${BASE}${route}/`,
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : route === '/pricing' ? 0.8 : 0.6,
  }));
}
