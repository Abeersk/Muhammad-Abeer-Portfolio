import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CertificationsSection } from "@/components/sections/CertificationsSection";
import { certificationsContent } from "@/data/certifications";
import type {
  Certification,
  CertificationCardData,
} from "@/types/portfolio";

const baseCertification: Certification = {
  id: "issued-image",
  title: "Agentic AI Certification",
  issuer: "Example Academy",
  status: "issued",
  completionDate: "March 2026",
  credentialId: "CERT-001",
  verificationUrl: "https://verify.example.com/credentials/001",
  assetPath: "/certificates/agentic-ai.webp",
  assetAlt: "Agentic AI certificate",
  verified: true,
};

const inProgressCertification: Certification = {
  ...baseCertification,
  id: "in-progress",
  title: "Cloud AI Program",
  issuer: "Example Institute",
  status: "in-progress",
  completionDate: null,
  credentialId: null,
  verificationUrl: "http://insecure.example.com/verify",
  assetPath: "/certificates/missing.png",
  assetAlt: "",
};

const issuedPdfCertification: Certification = {
  ...baseCertification,
  id: "issued-pdf",
  title: "RAG Credential",
  issuer: "Example Org",
  completionDate: "February 2026",
  credentialId: null,
  verificationUrl: null,
  assetPath: "/certificates/rag.pdf",
  assetAlt: "",
};

const unverifiedCertification: Certification = {
  ...baseCertification,
  id: "unverified",
  title: "Unconfirmed Credential",
  verified: false,
};

const incompleteCertification: Certification = {
  ...baseCertification,
  id: "incomplete",
  title: "Credential Without Date",
  completionDate: null,
};

const assets: Record<string, CertificationCardData["asset"]> = {
  "issued-image": {
    path: "/certificates/agentic-ai.webp",
    kind: "image",
  },
  "issued-pdf": {
    path: "/certificates/rag.pdf",
    kind: "pdf",
  },
  "in-progress": null,
};

function resolveAsset(certification: Certification) {
  return assets[certification.id] ?? null;
}

function renderCertifications() {
  return render(
    <CertificationsSection
      items={[
        baseCertification,
        inProgressCertification,
        issuedPdfCertification,
        unverifiedCertification,
        incompleteCertification,
      ]}
      content={certificationsContent}
      resolveAsset={resolveAsset}
    />,
  );
}

function cardFor(title: string): HTMLElement {
  const heading = screen.getByRole("heading", { level: 3, name: title });
  const article = heading.closest("article");
  if (!article) throw new Error(`Expected article for ${title}`);
  return article;
}

describe("CertificationsSection", () => {
  it("hides the entire section when no verified, complete credentials exist", () => {
    const { container } = render(<CertificationsSection />);
    expect(container).toBeEmptyDOMElement();
    expect(
      screen.queryByRole("region", {
        name: "Certifications & Credentials",
      }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("CERTIFICATIONS")).not.toBeInTheDocument();
    expect(screen.queryByText(/\[Add|Editable/i)).not.toBeInTheDocument();
  });

  it("renders only verified complete credentials with truthful verification links and local asset actions", () => {
    renderCertifications();

    expect(
      screen.getByRole("region", {
        name: "Certifications & Credentials",
      }),
    ).toHaveAttribute("id", "certifications");
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Certifications & Credentials",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("CERTIFICATIONS")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(3);

    expect(
      screen.queryByText("Unconfirmed Credential"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("Credential Without Date"),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/\[Add|Editable/i)).not.toBeInTheDocument();

    const imageCard = cardFor("Agentic AI Certification");
    expect(within(imageCard).getByText("Issued")).toBeInTheDocument();
    expect(within(imageCard).getByText("Example Academy")).toBeInTheDocument();
    expect(
      within(imageCard).getByText(/Completion Date:/),
    ).toHaveTextContent("Completion Date: March 2026");
    expect(
      within(imageCard).getByText(/Credential ID:/),
    ).toHaveTextContent("Credential ID: CERT-001");

    const verifyLink = within(imageCard).getByRole("link", {
      name: /Verify credential for Agentic AI Certification/,
    });
    expect(verifyLink).toHaveAttribute(
      "href",
      "https://verify.example.com/credentials/001",
    );
    expect(verifyLink).toHaveAttribute("target", "_blank");
    expect(verifyLink).toHaveAttribute("rel", "noopener noreferrer");

    const previewButton = within(imageCard).getByRole("button", {
      name: /Preview certificate for Agentic AI Certification/,
    });
    expect(previewButton).toHaveAttribute("aria-haspopup", "dialog");

    const pdfCard = cardFor("RAG Credential");
    expect(within(pdfCard).getByText("Issued")).toBeInTheDocument();
    expect(
      within(pdfCard).queryByRole("link", { name: /Verify credential/ }),
    ).not.toBeInTheDocument();
    const pdfLink = within(pdfCard).getByRole("link", {
      name: /View certificate PDF for RAG Credential/,
    });
    expect(pdfLink).toHaveAttribute("href", "/certificates/rag.pdf");
    expect(pdfLink).toHaveAttribute("target", "_blank");
    expect(pdfLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(pdfLink).toHaveAttribute("type", "application/pdf");

    const progressCard = cardFor("Cloud AI Program");
    expect(within(progressCard).getByText("In Progress")).toBeInTheDocument();
    expect(
      within(progressCard).queryByText(/Completion Date|Expected Completion/),
    ).not.toBeInTheDocument();
    expect(
      within(progressCard).queryByText(/Credential ID/),
    ).not.toBeInTheDocument();
    expect(within(progressCard).queryByRole("link")).not.toBeInTheDocument();
    expect(within(progressCard).queryByRole("button")).not.toBeInTheDocument();
  });

  it("opens an accessible local certificate preview dialog and restores focus on close", async () => {
    const user = userEvent.setup();
    renderCertifications();

    const previewButton = screen.getByRole("button", {
      name: /Preview certificate for Agentic AI Certification/,
    });
    await user.click(previewButton);

    const dialog = await screen.findByRole("dialog", {
      name: "Agentic AI Certification",
    });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(within(dialog).getByText("Certificate Preview")).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Example Academy — Issued/),
    ).toBeInTheDocument();

    const certificateImage = within(dialog).getByRole("img", {
      name: "Agentic AI certificate",
    });
    expect(certificateImage).toHaveAttribute(
      "src",
      "/certificates/agentic-ai.webp",
    );

    const dialogVerify = within(dialog).getByRole("link", {
      name: /Verify credential for Agentic AI Certification/,
    });
    expect(dialogVerify).toHaveAttribute(
      "href",
      "https://verify.example.com/credentials/001",
    );
    expect(dialogVerify).toHaveAttribute("target", "_blank");
    expect(dialogVerify).toHaveAttribute("rel", "noopener noreferrer");

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(previewButton).toHaveFocus();

    await user.click(previewButton);
    const reopened = await screen.findByRole("dialog", {
      name: "Agentic AI Certification",
    });
    await user.click(
      within(reopened).getByRole("button", {
        name: "Close certificate preview",
      }),
    );
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(previewButton).toHaveFocus();
    expect(
      screen.queryByText(/\[Add|Editable/i),
    ).not.toBeInTheDocument();
    // Only the explicitly published credentials are ever present.
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });
});
