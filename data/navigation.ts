import type { NavItem } from "@/types/portfolio";

import { certifications } from "@/data/certifications";
import { hasPublishableCertifications } from "@/lib/certifications";

/**
 * Primary navigation order.
 *
 * `available: false` flags sections not yet present in the current build
 * (Certifications while no verified credential is configured). They remain in
 * this typed source of truth in reference order; `liveNavigation` filters them
 * out of header/footer chrome until their sections exist, preventing dead
 * anchors. Certifications becomes available automatically when
 * `data/certifications.ts` contains at least one publishable credential. The
 * Contact Hub exists now and is linked from the navigation and CTAs.
 *
 * `Interactive Labs` replaces the former single "MCP Lab" link with a compact
 * dropdown that groups the three existing interactive destinations. Its own
 * `href` points at the AI Automation Playground so keyboard/mobile fallbacks
 * still have a direct destination.
 */
export const navigation = [
  { label: "Home", href: "#hero", available: true },
  { label: "About", href: "#about", available: true },
  { label: "Services", href: "#services", available: true },
  { label: "Projects", href: "#projects", available: true },
  {
    label: "Interactive Labs",
    href: "#automation-playground",
    emphasis: true,
    available: true,
    items: [
      {
        label: "AI Automation Playground",
        description: "Experience intelligent workflows",
        href: "#automation-playground",
        icon: "sparkles",
      },
      {
        label: "MCP Lab",
        description: "Explore agent and tool interactions",
        href: "#simulator",
        icon: "workflow",
      },
      {
        label: "Business Solutions",
        description: "Discover automation opportunities",
        href: "#business-solutions",
        icon: "building",
      },
    ],
  },
  { label: "Skills", href: "#skills", available: true },
  {
    label: "Certifications",
    href: "#certifications",
    available: hasPublishableCertifications(certifications),
  },
  { label: "Experience", href: "#experience", available: true },
  { label: "Contact", href: "#contact", available: true },
] as const satisfies readonly NavItem[];

/** Navigation items whose target sections exist in the current build. */
export const liveNavigation: readonly NavItem[] = navigation.filter(
  (item) => item.available !== false,
);

/**
 * Every in-page target reachable from the live navigation, including dropdown
 * destinations, deduplicated in navigation order.
 */
export function getNavigationHrefs(
  items: readonly NavItem[] = liveNavigation,
): `#${string}`[] {
  const hrefs: `#${string}`[] = [];
  for (const item of items) {
    if (!hrefs.includes(item.href)) hrefs.push(item.href);
    for (const child of item.items ?? []) {
      if (!hrefs.includes(child.href)) hrefs.push(child.href);
    }
  }
  return hrefs;
}

export function isSectionAvailable(href: `#${string}`): boolean {
  return liveNavigation.some(
    (item) =>
      item.href === href || item.items?.some((child) => child.href === href),
  );
}
