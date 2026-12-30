import "server-only";

import { profile } from "@/data/profile";
import { inspectLocalAsset } from "@/lib/local-assets";

/**
 * Determines at build/request time whether the owner-supplied résumé PDF
 * actually exists in `/public`. Download actions are only rendered when true,
 * so visitors never trigger a dead download/404.
 *
 * @param publicRoot Optional override used by tests to inspect a temp folder.
 */
export function isResumePdfAvailable(
  publicRoot?: string,
): boolean {
  return (
    inspectLocalAsset(profile.resume.pdfPath, publicRoot)?.kind === "pdf"
  );
}
