import "server-only";

import { inspectLocalAsset } from "@/lib/local-assets";
import type { CertificateAssetAvailability } from "@/types/portfolio";

/**
 * Resolves a configured local certificate asset under `/public`. Returns
 * `null` when the path is invalid/unsupported or the file does not exist, so
 * the UI hides the preview/PDF action instead of showing a broken asset.
 */
export function resolveCertificateAsset(
  assetPath: string | null,
  publicRoot?: string,
): CertificateAssetAvailability | null {
  const asset = inspectLocalAsset(assetPath, publicRoot);
  if (!asset) return null;
  return { path: asset.path, kind: asset.kind };
}
