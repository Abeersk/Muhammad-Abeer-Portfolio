import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  certifications,
  certificationsContent,
} from "@/data/certifications";
import { isSectionAvailable, liveNavigation, navigation } from "@/data/navigation";
import { profile } from "@/data/profile";
import { resolveCertificateAsset } from "@/lib/certificate-assets";
import {
  getPublishedCertifications,
  getVerificationUrl,
  hasPublishableCertifications,
  isPublishableCertification,
} from "@/lib/certifications";
import {
  getLocalAssetKind,
  inspectLocalAsset,
  normalizePublicAssetPath,
  resolvePublicAbsolutePath,
} from "@/lib/local-assets";
import { isResumePdfAvailable } from "@/lib/resume";
import {
  getEmailHref,
  getPublicSocialLinks,
  normalizeSocialHref,
} from "@/lib/social-links";
import type { Certification } from "@/types/portfolio";

const tempRoots: string[] = [];

function createTempPublicRoot(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-assets-"));
  tempRoots.push(root);
  return root;
}

afterEach(() => {
  while (tempRoots.length > 0) {
    const root = tempRoots.pop();
    if (root) fs.rmSync(root, { recursive: true, force: true });
  }
});

const baseCertification: Certification = {
  id: "issued-1",
  title: "Agentic AI Credential",
  issuer: "Example Academy",
  status: "issued",
  completionDate: "March 2026",
  credentialId: "CERT-001",
  verificationUrl: "https://verify.example.com/credentials/issued-1",
  assetPath: "/certificates/agentic-ai.webp",
  assetAlt: "Agentic AI credential certificate",
  verified: true,
};

describe("certifications data and publish rules", () => {
  it("ships no fabricated credentials and keeps the section/nav hidden by default", () => {
    expect(certifications).toEqual([]);
    expect(hasPublishableCertifications(certifications)).toBe(false);
    expect(getPublishedCertifications(certifications)).toEqual([]);
    expect(certificationsContent.title).toBe("Certifications & Credentials");
    expect(certificationsContent.badgeLabel).toBe("CERTIFICATIONS");
    expect(certificationsContent.description).toBeNull();
    expect(certificationsContent.verifyLabel).toBe("Verify credential");

    const certNav = navigation.find(
      (item) => item.href === "#certifications",
    );
    expect(certNav).toMatchObject({
      label: "Certifications",
      available: false,
    });
    expect(isSectionAvailable("#certifications")).toBe(false);
    expect(liveNavigation.map((item) => item.href)).toEqual([
      "#hero",
      "#about",
      "#services",
      "#projects",
      "#automation-playground",
      "#skills",
      "#experience",
      "#contact",
    ]);
  });

  it("publishes only verified, complete credentials and preserves order without duplicates", () => {
    const inProgress: Certification = {
      ...baseCertification,
      id: "in-progress-1",
      title: "Cloud AI Program",
      status: "in-progress",
      completionDate: null,
      credentialId: null,
    };
    const unverified: Certification = {
      ...baseCertification,
      id: "unverified-1",
      title: "Unconfirmed Placeholder",
      verified: false,
    };
    const missingDate: Certification = {
      ...baseCertification,
      id: "missing-date",
      completionDate: null,
    };
    const blankIssuer: Certification = {
      ...baseCertification,
      id: "blank-issuer",
      issuer: "   ",
    };
    const duplicate: Certification = {
      ...baseCertification,
      title: "Duplicate Id",
    };

    expect(isPublishableCertification(baseCertification)).toBe(true);
    expect(isPublishableCertification(inProgress)).toBe(true);
    expect(isPublishableCertification(unverified)).toBe(false);
    expect(isPublishableCertification(missingDate)).toBe(false);
    expect(isPublishableCertification(blankIssuer)).toBe(false);

    expect(
      getPublishedCertifications([
        baseCertification,
        unverified,
        inProgress,
        missingDate,
        blankIssuer,
        duplicate,
      ]),
    ).toEqual([baseCertification, inProgress]);

    expect(
      hasPublishableCertifications([baseCertification]),
    ).toBe(true);
    expect(
      hasPublishableCertifications([unverified, missingDate]),
    ).toBe(false);
  });

  it("accepts only HTTPS verification URLs", () => {
    expect(
      getVerificationUrl("https://verify.example.com/credentials/abc"),
    ).toBe("https://verify.example.com/credentials/abc");
    expect(
      getVerificationUrl("  https://verify.example.com/credentials/abc  "),
    ).toBe("https://verify.example.com/credentials/abc");
    expect(getVerificationUrl("http://verify.example.com/abc")).toBeNull();
    expect(getVerificationUrl("javascript:alert(1)")).toBeNull();
    expect(getVerificationUrl("data:text/html,<p>bad</p>")).toBeNull();
    expect(getVerificationUrl("not a url")).toBeNull();
    expect(getVerificationUrl("")).toBeNull();
    expect(getVerificationUrl("   ")).toBeNull();
    expect(getVerificationUrl(null)).toBeNull();
  });
});

describe("profile social links", () => {
  it("resolves the three confirmed profile socials with safe link attributes", () => {
    const socials = getPublicSocialLinks(profile.socials);

    expect(socials.map((social) => social.icon)).toEqual([
      "github",
      "linkedin",
      "upwork",
    ]);

    const github = socials[0];
    expect(github).toMatchObject({
      href: "https://github.com/Abeersk",
      external: true,
      target: "_blank",
      rel: "noopener noreferrer",
    });

    const linkedin = socials[1];
    expect(linkedin).toMatchObject({
      href: "https://www.linkedin.com/in/abeer-shaikh-431087381/",
      external: true,
      target: "_blank",
      rel: "noopener noreferrer",
    });

    const upwork = socials[2];
    expect(upwork).toMatchObject({
      href: "https://www.upwork.com/freelancers/~01716ff38f28964733?mp_source=share",
      external: true,
      target: "_blank",
      rel: "noopener noreferrer",
    });
  });

  it("hides missing, insecure, malformed, and duplicate entries", () => {
    const hiddenEntries = [
      { label: "Empty", href: "", icon: "github" as const },
      {
        label: "Script",
        href: "javascript:alert(1)",
        icon: "x" as const,
      },
      {
        label: "Insecure",
        href: "http://example.com/profile",
        icon: "linkedin" as const,
      },
      {
        label: "Bad Email",
        href: "mailto:not-an-email",
        icon: "mail" as const,
      },
      {
        label: "   ",
        href: "https://example.com/profile",
        icon: "x" as const,
      },
      {
        label: "Valid Profile",
        href: "https://example.com/profile",
        icon: "github" as const,
      },
      {
        label: "Duplicate Profile",
        href: "https://example.com/profile",
        icon: "github" as const,
      },
    ];

    expect(getPublicSocialLinks(hiddenEntries)).toEqual([
      {
        label: "Valid Profile",
        href: "https://example.com/profile",
        icon: "github",
        external: true,
        target: "_blank",
        rel: "noopener noreferrer",
      },
    ]);
  });

  it("validates email and social URLs", () => {
    expect(normalizeSocialHref("https://x.com/example")).toEqual({
      href: "https://x.com/example",
      external: true,
    });
    expect(normalizeSocialHref("mailto:owner@example.com")).toEqual({
      href: "mailto:owner@example.com",
      external: false,
    });
    expect(normalizeSocialHref("https://")).toBeNull();
    expect(normalizeSocialHref("ftp://example.com")).toBeNull();
    expect(normalizeSocialHref("mailto:owner@")).toBeNull();
    expect(normalizeSocialHref(null)).toBeNull();
    expect(getEmailHref("owner@example.com")).toBe(
      "mailto:owner@example.com",
    );
    expect(getEmailHref("invalid")).toBeNull();
    expect(getEmailHref("")).toBeNull();
  });
});

describe("local resume and certificate assets", () => {
  it("normalizes only safe single-slash public paths", () => {
    expect(normalizePublicAssetPath("/certificates/ai.webp")).toBe(
      "/certificates/ai.webp",
    );
    expect(normalizePublicAssetPath("  /Muhammad_Abeer_Resume.pdf  ")).toBe(
      "/Muhammad_Abeer_Resume.pdf",
    );
    expect(normalizePublicAssetPath("certificates/ai.webp")).toBeNull();
    expect(normalizePublicAssetPath("https://example.com/ai.webp")).toBeNull();
    expect(normalizePublicAssetPath("//example.com/ai.webp")).toBeNull();
    expect(normalizePublicAssetPath("/certificates/../secret.pdf")).toBeNull();
    expect(normalizePublicAssetPath("/certificates/%2e%2e/secret.png")).toBeNull();
    expect(normalizePublicAssetPath("/certificates/%2E%2E/secret.png")).toBeNull();
    expect(normalizePublicAssetPath("/certificates/ai.webp?x=1")).toBeNull();
    expect(normalizePublicAssetPath("/certificates/ai.webp#preview")).toBeNull();
    expect(normalizePublicAssetPath("/certificates\\ai.webp")).toBeNull();
    expect(normalizePublicAssetPath("/")).toBeNull();
    expect(normalizePublicAssetPath("")).toBeNull();
    expect(normalizePublicAssetPath(null)).toBeNull();

    expect(getLocalAssetKind("/a.png")).toBe("image");
    expect(getLocalAssetKind("/a.JPEG")).toBe("image");
    expect(getLocalAssetKind("/a.webp")).toBe("image");
    expect(getLocalAssetKind("/a.avif")).toBe("image");
    expect(getLocalAssetKind("/resume.pdf")).toBe("pdf");
    expect(getLocalAssetKind("/notes.txt")).toBeNull();
  });

  it("resolves existing files, ignores missing/unsupported assets, and blocks traversal", () => {
    const root = createTempPublicRoot();
    fs.mkdirSync(path.join(root, "certificates"), { recursive: true });
    fs.writeFileSync(path.join(root, "Muhammad_Abeer_Resume.pdf"), "%PDF-1.4");
    fs.writeFileSync(
      path.join(root, "certificates", "agentic-ai.webp"),
      "fake-image",
    );
    fs.writeFileSync(
      path.join(root, "certificates", "agentic-ai.pdf"),
      "%PDF-1.4",
    );
    fs.writeFileSync(
      path.join(root, "certificates", "notes.txt"),
      "unsupported",
    );
    fs.mkdirSync(path.join(root, "certificates", "folder.png"));

    expect(
      inspectLocalAsset("/Muhammad_Abeer_Resume.pdf", root),
    ).toEqual({ path: "/Muhammad_Abeer_Resume.pdf", kind: "pdf" });
    expect(
      inspectLocalAsset("/certificates/agentic-ai.webp", root),
    ).toEqual({
      path: "/certificates/agentic-ai.webp",
      kind: "image",
    });
    expect(inspectLocalAsset("/certificates/missing.png", root)).toBeNull();
    expect(inspectLocalAsset("/certificates/notes.txt", root)).toBeNull();
    expect(inspectLocalAsset("/certificates/folder.png", root)).toBeNull();
    expect(inspectLocalAsset("/../outside.pdf", root)).toBeNull();
    expect(resolvePublicAbsolutePath("/../outside.pdf", root)).toBeNull();

    expect(
      resolveCertificateAsset("/certificates/agentic-ai.webp", root),
    ).toEqual({
      path: "/certificates/agentic-ai.webp",
      kind: "image",
    });
    expect(
      resolveCertificateAsset("/certificates/agentic-ai.pdf", root),
    ).toEqual({
      path: "/certificates/agentic-ai.pdf",
      kind: "pdf",
    });
    expect(
      resolveCertificateAsset("/certificates/missing.png", root),
    ).toBeNull();

    expect(isResumePdfAvailable(root)).toBe(true);
    expect(
      isResumePdfAvailable(path.join(root, "missing-public")),
    ).toBe(false);
    // The owner-supplied résumé PDF now lives at the expected public path.
    expect(isResumePdfAvailable()).toBe(true);
  });
});
