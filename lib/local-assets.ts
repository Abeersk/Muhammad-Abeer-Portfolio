import "server-only";

import fs from "node:fs";
import path from "node:path";

export type LocalAssetKind = "image" | "pdf";

export type LocalAsset = {
  /** Normalized public URL path (always begins with a single `/`). */
  path: string;
  kind: LocalAssetKind;
};

const IMAGE_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".avif",
  ".gif",
]);
const PDF_EXTENSIONS = new Set([".pdf"]);

/**
 * Normalizes a configured `/public` asset path and rejects empty values,
 * remote URLs, query/hash fragments, backslashes, and path traversal.
 */
export function normalizePublicAssetPath(
  input: string | null | undefined,
): string | null {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed || !trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return null;
  }
  if (
    trimmed.includes("\\") ||
    trimmed.includes("\0") ||
    trimmed.includes("?") ||
    trimmed.includes("#")
  ) {
    return null;
  }

  const segments = trimmed.split("/").filter(Boolean);
  if (
    segments.length === 0 ||
    segments.some(
      (segment) =>
        segment === "." || segment === ".." || segment.toLowerCase().includes("%2e"),
    )
  ) {
    return null;
  }

  return `/${segments.join("/")}`;
}

export function getLocalAssetKind(
  publicPath: string,
): LocalAssetKind | null {
  const extension = path.posix.extname(publicPath).toLowerCase();
  if (IMAGE_EXTENSIONS.has(extension)) return "image";
  if (PDF_EXTENSIONS.has(extension)) return "pdf";
  return null;
}

/**
 * Resolves a normalized public path inside the `/public` root, rejecting any
 * resolved path that would escape that root.
 */
export function resolvePublicAbsolutePath(
  publicPath: string,
  publicRoot: string = path.join(process.cwd(), "public"),
): string | null {
  const normalized = normalizePublicAssetPath(publicPath);
  if (!normalized) return null;

  const root = path.resolve(/* turbopackIgnore: true */ publicRoot);
  const absolute = path.resolve(
    /* turbopackIgnore: true */ root,
    normalized.replace(/^\/+/, ""),
  );
  if (absolute === root || !absolute.startsWith(`${root}${path.sep}`)) {
    return null;
  }
  return absolute;
}

/**
 * Checks at build/request time whether a configured local asset exists and is
 * a supported image/PDF. Missing assets return `null` so callers can hide the
 * related action instead of rendering a dead link or placeholder.
 */
export function inspectLocalAsset(
  input: string | null | undefined,
  publicRoot: string = path.join(process.cwd(), "public"),
): LocalAsset | null {
  const normalized = normalizePublicAssetPath(input);
  if (!normalized) return null;

  const kind = getLocalAssetKind(normalized);
  if (!kind) return null;

  const absolute = resolvePublicAbsolutePath(normalized, publicRoot);
  if (!absolute) return null;

  try {
    if (!fs.statSync(/* turbopackIgnore: true */ absolute).isFile()) {
      return null;
    }
  } catch {
    return null;
  }

  return { path: normalized, kind };
}
