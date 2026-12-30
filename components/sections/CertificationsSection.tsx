import { Award } from "lucide-react";

import { CertificationsGrid } from "@/components/features/certifications/CertificationsGrid";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionBadge } from "@/components/layout/SectionBadge";
import { Reveal } from "@/components/shared/Reveal";
import {
  certifications as defaultCertifications,
  certificationsContent as defaultContent,
} from "@/data/certifications";
import { resolveCertificateAsset } from "@/lib/certificate-assets";
import { getPublishedCertifications } from "@/lib/certifications";
import type {
  Certification,
  CertificationCardData,
  CertificationsContent,
} from "@/types/portfolio";

type CertificationsSectionProps = {
  /** Typed credential entries; defaults to `data/certifications.ts`. */
  items?: readonly Certification[];
  content?: CertificationsContent;
  /** Server-side asset resolver; injectable for tests. */
  resolveAsset?: (
    certification: Certification,
  ) => CertificationCardData["asset"];
};

/**
 * Certifications & Credentials section in the reference slot between Skills
 * and Experience (reference.html lines 1241-1293, preserving the section
 * rhythm, badge, card glass styles, and typography).
 *
 * Incomplete placeholders are never rendered: only owner-verified entries
 * pass `getPublishedCertifications`, and when none are publishable the whole
 * section is omitted (matching the navigation link). Local certificate assets
 * are resolved server-side so missing files hide their actions gracefully.
 */
export function CertificationsSection({
  items = defaultCertifications,
  content = defaultContent,
  resolveAsset = (certification) =>
    resolveCertificateAsset(certification.assetPath),
}: CertificationsSectionProps) {
  const published = getPublishedCertifications(items);
  if (published.length === 0) return null;

  const cards: CertificationCardData[] = published.map((certification) => ({
    certification,
    asset: resolveAsset(certification),
  }));
  const description = content.description?.trim();

  return (
    <Section
      id="certifications"
      tone="alt"
      className="relative"
      aria-labelledby="certifications-heading"
    >
      <Container>
        <Reveal className="mb-10 max-w-3xl">
          <SectionBadge icon={Award} className="mb-2">
            {content.badgeLabel}
          </SectionBadge>
          <h2
            id="certifications-heading"
            className="text-3xl font-bold text-white sm:text-4xl"
          >
            {content.title}
          </h2>
          {description ? (
            <p className="mt-1 text-xs text-gray-400 sm:text-sm">
              {description}
            </p>
          ) : null}
        </Reveal>

        <CertificationsGrid cards={cards} content={content} />
      </Container>
    </Section>
  );
}
