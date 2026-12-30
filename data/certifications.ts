import type {
  Certification,
  CertificationsContent,
} from "@/types/portfolio";

/**
 * Verified certifications and credentials.
 *
 * Owner configuration:
 * - Add an entry ONLY after confirming the credential is real. Set
 *   `verified: true` only for confirmed credentials; unverified entries are
 *   hidden from the public page.
 * - `title`, `issuer`, and `id` are required. `issued` credentials require a
 *   `completionDate`; `in-progress` credentials may omit dates.
 * - `verificationUrl` must be a real HTTPS verification page (never invent
 *   one). Leave it `null` to omit the verification link.
 * - Optional local preview assets live under `public/certificates/` and are
 *   referenced as `/certificates/<file-name>`. Supported formats:
 *   `.png`, `.jpg`, `.jpeg`, `.webp`, `.avif`, `.gif` (preview dialog) and
 *   `.pdf` (opens in a new tab). Missing files are hidden automatically.
 * - While no publishable credential exists, the Certifications section and its
 *   navigation link are omitted entirely (no placeholder cards).
 */
export const certifications: readonly Certification[] = [];

export const certificationsContent = {
  badgeLabel: "CERTIFICATIONS",
  title: "Certifications & Credentials",
  description: null,
  statusLabels: {
    issued: "Issued",
    "in-progress": "In Progress",
  },
  issuerLabel: "Issuing Org",
  issuedDateLabel: "Completion Date",
  expectedDateLabel: "Expected Completion",
  credentialIdLabel: "Credential ID",
  verifyLabel: "Verify credential",
  previewLabel: "Preview certificate",
  viewPdfLabel: "View certificate PDF",
  opensInNewTabLabel: "opens in new tab",
  previewDialog: {
    eyebrow: "Certificate Preview",
    closeIconLabel: "Close certificate preview",
    closeButtonLabel: "Close",
  },
} as const satisfies CertificationsContent;
