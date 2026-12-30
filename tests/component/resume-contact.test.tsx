import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AutomationProvider } from "@/components/features/playground/AutomationProvider";
import { ResumeDialogProvider } from "@/components/features/resume/ResumeDialogProvider";
import { ResumeTrigger } from "@/components/features/resume/ResumeTrigger";
import { ContactSection } from "@/components/sections/ContactSection";
import {
  contactRoleEnquiryConflict,
  contactRoleEnquiryMessage,
} from "@/data/contact";
import { profile } from "@/data/profile";

function stubMatchMedia(reduced: boolean) {
  const matchMedia = vi.fn((query: string) => ({
    matches: query.includes("prefers-reduced-motion") ? reduced : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => true),
  }));
  vi.stubGlobal("matchMedia", matchMedia);
}

class MockIntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin = "";
  readonly thresholds: readonly number[] = [];
  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
  takeRecords = (): IntersectionObserverEntry[] => [];
}

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  stubMatchMedia(true);
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderResumeWithContact() {
  return render(
    <AutomationProvider>
      <ResumeDialogProvider pdfAvailable>
        <ResumeTrigger>Open resume</ResumeTrigger>
        <ContactSection />
      </ResumeDialogProvider>
    </AutomationProvider>,
  );
}

describe("résumé dialog contact actions", () => {
  it("renders Download Resume with the real PDF path and closes on Discuss a Role", async () => {
    const user = userEvent.setup();
    renderResumeWithContact();

    await user.click(screen.getByRole("button", { name: "Open resume" }));
    const dialog = await screen.findByRole("dialog", { name: profile.name });

    const download = within(dialog).getByRole("link", {
      name: /Download Resume/i,
    });
    expect(download).toHaveAttribute("href", profile.resume.pdfPath);
    expect(download).toHaveAttribute("download");

    await user.click(
      within(dialog).getByRole("button", { name: /Discuss a Role/i }),
    );

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    const message = screen.getByLabelText("Message");
    await waitFor(() => {
      expect(message).toHaveValue(contactRoleEnquiryMessage);
    });
    expect(message).toBeEnabled();
    expect(screen.getByLabelText("Your Name")).toHaveValue("");
    expect(screen.getByLabelText("Your Email")).toHaveValue("");
    expect(fetchMock).not.toHaveBeenCalled();

    const card = document.querySelector<HTMLElement>("[data-contact-card]");
    expect(card).not.toBeNull();
    await waitFor(() => {
      expect(card).toHaveClass("contact-card-highlight");
    });
    await waitFor(
      () => {
        expect(
          screen.getByRole("heading", {
            level: 2,
            name: "Have a project or remote role in mind?",
          }),
        ).toHaveFocus();
      },
      { timeout: 2000 },
    );
  });

  it("preserves a manually entered message and offers a non-destructive replacement", async () => {
    const user = userEvent.setup();
    renderResumeWithContact();

    const message = screen.getByLabelText("Message");
    await user.type(message, "I have a custom message already.");

    await user.click(screen.getByRole("button", { name: "Open resume" }));
    const dialog = await screen.findByRole("dialog", { name: profile.name });
    await user.click(
      within(dialog).getByRole("button", { name: /Discuss a Role/i }),
    );

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    expect(message).toHaveValue("I have a custom message already.");
    const conflict = await screen.findByRole("group", {
      name: contactRoleEnquiryConflict.title,
    });
    expect(conflict).toHaveTextContent(contactRoleEnquiryConflict.description);

    await user.click(
      within(conflict).getByRole("button", {
        name: contactRoleEnquiryConflict.replaceLabel,
      }),
    );
    expect(message).toHaveValue(contactRoleEnquiryMessage);
    expect(
      screen.queryByRole("group", {
        name: contactRoleEnquiryConflict.title,
      }),
    ).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
