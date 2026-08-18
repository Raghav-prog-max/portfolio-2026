/**
 * Canonical origin, in one place.
 *
 * Resolution order:
 *  1. NEXT_PUBLIC_SITE_URL — set this once the custom domain is bought.
 *  2. VERCEL_PROJECT_PRODUCTION_URL — Vercel injects the stable production
 *     hostname at build time, so a fresh deploy has correct canonical links,
 *     sitemap entries and OG tags with no configuration at all.
 *  3. The aspirational domain, used for local builds.
 *
 * The point is that these three never disagree: an OG tag pointing at a domain
 * nobody owns renders a broken preview everywhere the link is shared.
 */
const fromEnv =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined);

export const SITE_URL = (fromEnv ?? "https://raghavsharma.dev").replace(/\/$/, "");

export const SITE_NAME = "Raghav Sharma";
