import { profile } from "@/data/profile";
import { siteConfig } from "@/data/site";
import { getPublicSocialLinks } from "@/lib/social-links";

export type PersonJsonLd = {
  "@context": "https://schema.org";
  "@type": "Person";
  name: string;
  url: string;
  email?: string;
  jobTitle: string;
  description: string;
  address: string | Record<string, string>;
  sameAs: string[];
  knowsAbout: string[];
};

function buildAddress(location: string): string | Record<string, string> {
  const parts = location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length < 2) return location;

  return {
    "@type": "PostalAddress",
    addressLocality: parts.slice(0, -1).join(", "),
    addressCountry: parts[parts.length - 1] ?? "",
  };
}

/**
 * Builds the schema.org Person graph from confirmed data only:
 * `data/profile.ts`, `data/site.ts`, and validated profile social URLs.
 * No portrait, credentials, metrics, or URLs are invented here.
 */
export function buildPersonJsonLd(siteUrl: string): PersonJsonLd {
  const sameAs = getPublicSocialLinks(profile.socials)
    .filter((social) => social.external)
    .map((social) => social.href);

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: `${siteUrl}/`,
    ...(profile.email ? { email: profile.email } : {}),
    jobTitle: profile.role,
    description: siteConfig.description,
    address: buildAddress(profile.location),
    sameAs,
    knowsAbout: [...siteConfig.knowsAbout],
  };
}

/**
 * Serializes JSON-LD for a `<script type="application/ld+json">` tag while
 * escaping characters that could terminate the script element.
 */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
