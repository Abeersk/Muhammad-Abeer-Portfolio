import type { Certification } from "@/types/portfolio";

function cleanText(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Returns a safe external verification URL. Only absolute HTTPS URLs are
 * accepted; empty, malformed, insecure, and script URLs return `null`.
 */
export function getVerificationUrl(
  value: string | null | undefined,
): string | null {
  const trimmed = cleanText(value);
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" || !url.hostname) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/**
 * A credential is publishable only when the owner marked it verified and the
 * required truthful fields are present. Issued credentials require a completion
 * date; in-progress credentials may omit all dates. This keeps placeholder or
 * incomplete entries out of the public page.
 */
export function isPublishableCertification(
  certification: Certification,
): boolean {
  if (certification.verified !== true) return false;
  if (!cleanText(certification.id)) return false;
  if (!cleanText(certification.title)) return false;
  if (!cleanText(certification.issuer)) return false;
  if (
    certification.status !== "issued" &&
    certification.status !== "in-progress"
  ) {
    return false;
  }
  if (
    certification.status === "issued" &&
    !cleanText(certification.completionDate)
  ) {
    return false;
  }
  return true;
}

/**
 * Filters and deduplicates credentials for public rendering, preserving the
 * configured order.
 */
export function getPublishedCertifications(
  certifications: readonly Certification[],
): Certification[] {
  const seen = new Set<string>();
  const published: Certification[] = [];

  for (const certification of certifications) {
    if (!isPublishableCertification(certification)) continue;
    if (seen.has(certification.id)) continue;
    seen.add(certification.id);
    published.push(certification);
  }

  return published;
}

export function hasPublishableCertifications(
  certifications: readonly Certification[],
): boolean {
  return getPublishedCertifications(certifications).length > 0;
}
