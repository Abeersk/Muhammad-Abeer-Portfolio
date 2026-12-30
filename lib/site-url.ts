import "server-only";

const FALLBACK_SITE_URL = "http://localhost:3000";

function normalizeOrigin(value: string): string | null {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

/**
 * Resolves the public site origin for metadata, robots, and sitemap.
 * Priority: SITE_URL -> Vercel production URL -> Vercel deployment URL -> localhost.
 */
export function getSiteUrl(): string {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) {
    return normalizeOrigin(explicit) ?? FALLBACK_SITE_URL;
  }

  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProduction) {
    const normalized = normalizeOrigin(
      vercelProduction.startsWith("http")
        ? vercelProduction
        : `https://${vercelProduction}`,
    );
    if (normalized) return normalized;
  }

  const vercelDeployment = process.env.VERCEL_URL?.trim();
  if (vercelDeployment) {
    const normalized = normalizeOrigin(
      vercelDeployment.startsWith("http")
        ? vercelDeployment
        : `https://${vercelDeployment}`,
    );
    if (normalized) return normalized;
  }

  return FALLBACK_SITE_URL;
}
