import type { SocialLink } from "@/types/portfolio";

export type ResolvedSocialLink = {
  label: string;
  href: string;
  icon: SocialLink["icon"];
  /** True for https profile links that open in a new tab. */
  external: boolean;
  /** Set only for external links. */
  target?: "_blank";
  /** Set only for external links. */
  rel?: "noopener noreferrer";
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Returns a safe `mailto:` href for a confirmed email address, or `null` if
 * the configured value is missing/malformed.
 */
export function getEmailHref(
  email: string | null | undefined,
): string | null {
  if (typeof email !== "string") return null;
  const trimmed = email.trim();
  if (!EMAIL_PATTERN.test(trimmed)) return null;
  return `mailto:${trimmed}`;
}

/**
 * Validates a social link href. Only `https://` profile URLs and valid
 * `mailto:` addresses are accepted; empty values, insecure `http://`, and
 * script/custom protocols are rejected so incomplete entries can be hidden.
 */
export function normalizeSocialHref(
  href: string | null | undefined,
): { href: string; external: boolean } | null {
  if (typeof href !== "string") return null;
  const trimmed = href.trim();
  if (!trimmed) return null;

  if (trimmed.toLowerCase().startsWith("mailto:")) {
    const address = trimmed.slice("mailto:".length).trim();
    if (!EMAIL_PATTERN.test(address)) return null;
    return { href: `mailto:${address}`, external: false };
  }

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" || !url.hostname) return null;
    return { href: trimmed, external: true };
  } catch {
    return null;
  }
}

/**
 * Returns only complete, safe social links from typed profile data. Missing or
 * malformed entries are omitted instead of rendering broken placeholders.
 */
export function getPublicSocialLinks(
  socials: readonly SocialLink[],
): ResolvedSocialLink[] {
  const seen = new Set<string>();
  const resolved: ResolvedSocialLink[] = [];

  for (const social of socials) {
    const label = social.label.trim();
    const target = normalizeSocialHref(social.href);
    if (!label || !target) continue;

    const key = `${social.icon}:${target.href}`;
    if (seen.has(key)) continue;
    seen.add(key);

    resolved.push({
      label,
      icon: social.icon,
      href: target.href,
      external: target.external,
      ...(target.external
        ? { target: "_blank" as const, rel: "noopener noreferrer" as const }
        : {}),
    });
  }

  return resolved;
}
