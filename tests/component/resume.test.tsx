import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ResumeDialogProvider } from "@/components/features/resume/ResumeDialogProvider";
import { ResumeTrigger } from "@/components/features/resume/ResumeTrigger";
import { ProjectsExplorer } from "@/components/features/projects/ProjectsExplorer";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HeroSection } from "@/components/sections/HeroSection";
import { profile } from "@/data/profile";
import { projects, projectsContent } from "@/data/projects";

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
  private readonly callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }

  observe = (target: Element) => {
    this.callback(
      [
        {
          isIntersecting: true,
          target,
          boundingClientRect: { top: 0 },
        } as unknown as IntersectionObserverEntry,
      ],
      this as unknown as IntersectionObserver,
    );
  };

  unobserve = () => {};
  disconnect = () => {};
  takeRecords = (): IntersectionObserverEntry[] => [];
}

beforeEach(() => {
  stubMatchMedia(true);
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

async function openResumeDialog() {
  const dialog = await screen.findByRole("dialog", {
    name: profile.name,
  });
  expect(dialog).toBeInTheDocument();
  return dialog;
}

function expectSummaryContent(dialog: HTMLElement) {
  expect(within(dialog).getByText("Quick Résumé Summary")).toBeInTheDocument();
  expect(
    within(dialog).getByRole("heading", { level: 2, name: profile.name }),
  ).toBeInTheDocument();
  expect(
    within(dialog).getByText(`${profile.role} • ${profile.location}`),
  ).toBeInTheDocument();
  expect(
    within(dialog).getByText(profile.resume.availability),
  ).toBeInTheDocument();

  expect(
    within(dialog).getByRole("heading", { level: 3, name: "Summary" }),
  ).toBeInTheDocument();
  expect(
    within(dialog).getByText(profile.resume.summary),
  ).toBeInTheDocument();
  expect(profile.resume.summary).toBe(
    "Computer Science undergraduate at HITMS and an active learner at GIAIC, building AI agents, Digital FTEs, intelligent automation systems and full-stack applications.",
  );

  const expertiseHeading = within(dialog).getByRole("heading", {
    level: 3,
    name: "Core Expertise",
  });
  const expertiseSection = expertiseHeading.closest("section");
  expect(expertiseSection).not.toBeNull();
  for (const skill of profile.resume.coreExpertise) {
    expect(
      within(expertiseSection as HTMLElement).getByText(skill),
    ).toBeInTheDocument();
  }

  const projectsHeading = within(dialog).getByRole("heading", {
    level: 3,
    name: "Selected Projects",
  });
  const projectsSection = projectsHeading.closest("section");
  expect(projectsSection).not.toBeNull();
  for (const project of profile.resume.selectedProjects) {
    expect(
      within(projectsSection as HTMLElement).getByText(project.name),
    ).toBeInTheDocument();
    expect(
      within(projectsSection as HTMLElement).getByText(project.description),
    ).toBeInTheDocument();
    const link = within(projectsSection as HTMLElement).getByRole("link", {
      name: `Open ${project.name} case study`,
    });
    expect(link).toHaveAttribute("href", "#projects");
  }

  const educationHeading = within(dialog).getByRole("heading", {
    level: 3,
    name: "Education & Training",
  });
  const educationSection = educationHeading.closest("section");
  expect(educationSection).not.toBeNull();
  for (const entry of profile.resume.education) {
    expect(educationSection).toHaveTextContent(
      `${entry.program} — ${entry.institution}`,
    );
  }

  const careerHeading = within(dialog).getByRole("heading", {
    level: 3,
    name: "Career Focus",
  });
  const careerSection = careerHeading.closest("section");
  expect(careerSection).not.toBeNull();
  for (const focus of profile.resume.careerFocus) {
    expect(within(careerSection as HTMLElement).getByText(focus)).toBeInTheDocument();
  }
  expect(
    within(careerSection as HTMLElement).getByText(profile.resume.careerFocusNote),
  ).toBeInTheDocument();
  expect(profile.resume.careerFocusNote).toContain("not prior employment");
  expect(dialog.textContent).not.toMatch(/semester/i);
}

describe("resume preview dialog and triggers", () => {
  it("opens the shared dialog from the header, traps focus, hides PDF download when missing, and restores focus", async () => {
    const user = userEvent.setup();
    render(
      <ResumeDialogProvider pdfAvailable={false}>
        <SiteHeader />
      </ResumeDialogProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Resume" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(trigger);
    const dialog = await openResumeDialog();
    expectSummaryContent(dialog);

    // Focus starts inside the dialog (trapped by the modal primitive).
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    // No dead download action; truthful path + contact guidance is provided instead.
    expect(
      within(dialog).queryByRole("link", { name: /Download Resume/i }),
    ).not.toBeInTheDocument();
    expect(dialog.querySelector("a[download]")).toBeNull();
    expect(
      within(dialog).getByText(/Résumé PDF is not attached yet\./),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        `public${profile.resume.pdfPath}`,
      ),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Use the contact section to request a copy\./),
    ).toBeInTheDocument();
    expect(dialog.innerHTML).not.toMatch(
      /mailto:/i,
    );

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();

    // Close button path also restores focus to the trigger.
    await user.click(trigger);
    const reopened = await openResumeDialog();
    await user.click(
      within(reopened).getByRole("button", { name: "Close" }),
    );
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();
  });

  it("renders the PDF download only when the local file exists and resets scroll on reopen", async () => {
    const user = userEvent.setup();
    render(
      <ResumeDialogProvider pdfAvailable>
        <ResumeTrigger>Open resume</ResumeTrigger>
      </ResumeDialogProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Open resume" });
    await user.click(trigger);
    const dialog = await openResumeDialog();

    const download = within(dialog).getByRole("link", {
      name: /Download Resume/i,
    });
    expect(download).toHaveAttribute("href", profile.resume.pdfPath);
    expect(download).toHaveAttribute("download");
    expect(
      within(dialog).queryByText(/Résumé PDF is not attached yet\./),
    ).not.toBeInTheDocument();

    const scroller = dialog.querySelector<HTMLElement>("[data-resume-scroll]");
    expect(scroller).not.toBeNull();
    expect(scroller?.scrollTop).toBe(0);
    if (scroller) scroller.scrollTop = 180;

    await user.click(
      within(dialog).getByRole("button", {
        name: "Close resume preview",
      }),
    );
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();

    await user.click(trigger);
    const reopened = await openResumeDialog();
    const reopenedScroller =
      reopened.querySelector<HTMLElement>("[data-resume-scroll]");
    expect(reopenedScroller?.scrollTop).toBe(0);
  });

  it("opens from the mobile menu preview trigger and restores focus there", async () => {
    const user = userEvent.setup();
    render(
      <ResumeDialogProvider pdfAvailable={false}>
        <SiteHeader />
      </ResumeDialogProvider>,
    );

    await user.click(
      screen.getByRole("button", { name: "Toggle Navigation Menu" }),
    );
    const mobileTrigger = screen.getByRole("button", {
      name: "Preview Resume",
    });
    await user.click(mobileTrigger);

    const dialog = await openResumeDialog();
    expectSummaryContent(dialog);

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(mobileTrigger).toHaveFocus();
  });

  it("keeps hero case-study and preview actions without a standalone PDF button", async () => {
    const user = userEvent.setup();
    render(
      <ResumeDialogProvider pdfAvailable>
        <HeroSection />
      </ResumeDialogProvider>,
    );

    expect(
      screen.getByRole("link", { name: /Explore Case Studies/i }),
    ).toHaveAttribute("href", "#projects");
    expect(
      screen.queryByRole("link", { name: /Download resume PDF|PDF/i }),
    ).not.toBeInTheDocument();
    const heroPreview = screen.getByRole("button", {
      name: "Preview Resume",
    });
    await user.click(heroPreview);
    const dialog = await openResumeDialog();
    expect(
      within(dialog).getByRole("link", { name: /Download Resume/i }),
    ).toHaveAttribute("href", profile.resume.pdfPath);
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(heroPreview).toHaveFocus();
  });

  it("closes the résumé before opening a selected project case study", async () => {
    const user = userEvent.setup();
    render(
      <ResumeDialogProvider pdfAvailable>
        <ResumeTrigger>Open resume</ResumeTrigger>
        <ProjectsExplorer projects={projects} content={projectsContent} />
      </ResumeDialogProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Open resume" }));
    const dialog = await openResumeDialog();
    await user.click(
      within(dialog).getByRole("link", {
        name: "Open MCP Server Engineering case study",
      }),
    );

    const projectDialog = await screen.findByRole("dialog", {
      name: "MCP Server Engineering",
    });
    expect(
      screen.queryByRole("dialog", { name: profile.name }),
    ).not.toBeInTheDocument();
    expect(projectDialog).toBeInTheDocument();
    expect(
      within(projectDialog).getByRole("heading", {
        level: 4,
        name: "Conceptual MCP architecture",
      }),
    ).toBeInTheDocument();
  });
});
