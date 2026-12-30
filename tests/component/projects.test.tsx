import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ProjectVisualization } from "@/components/features/projects/ProjectVisualization";
import { ProjectsExplorer } from "@/components/features/projects/ProjectsExplorer";
import { projects, projectsContent } from "@/data/projects";
import type { Project } from "@/types/portfolio";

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

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

const bookProject = projects[0];
const hackathonProject = projects[1];
const autonomousProject = projects[2];
if (!bookProject || !hackathonProject || !autonomousProject) {
  throw new Error("Expected project fixtures");
}

describe("ProjectsExplorer", () => {
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    stubMatchMedia(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("combines category and search filters, reports live counts, and resets from the empty state", async () => {
    const user = userEvent.setup();
    render(<ProjectsExplorer projects={projects} content={projectsContent} />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Featured Projects" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(4);
    expect(screen.getByRole("status")).toHaveTextContent(
      "4 of 4 projects shown",
    );

    await user.click(screen.getByRole("button", { name: "AI Agents" }));
    expect(screen.getByRole("button", { name: "AI Agents" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(
      screen.queryByRole("heading", { level: 3, name: "Hackathon 3" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "3 of 4 projects shown",
    );

    // Reference defect B6: searching "Hackathon" under AI Agents must not
    // reveal the full-stack Hackathon card.
    await user.type(
      screen.getByRole("textbox", { name: "Search projects" }),
      "Hackathon",
    );
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.getByText("No matching projects")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "0 of 4 projects shown",
    );

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(
      screen.getByRole("textbox", { name: "Search projects" }),
    ).toHaveValue("");
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getAllByRole("article")).toHaveLength(4);
    expect(screen.getByRole("status")).toHaveTextContent(
      "4 of 4 projects shown",
    );

    await user.type(
      screen.getByRole("textbox", { name: "Search projects" }),
      "qdrant",
    );
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(
      screen.getByRole("heading", { level: 3, name: "Book-PAI" }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Clear project search" }),
    );
    expect(screen.getAllByRole("article")).toHaveLength(4);

    await user.type(
      screen.getByRole("textbox", { name: "Search projects" }),
      "cloudflare",
    );
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(
      screen.getByRole("heading", { level: 3, name: "MCP Server Engineering" }),
    ).toBeInTheDocument();
  });

  it("opens an accessible case-study dialog, toggles the simulated RAG sample, and restores focus", async () => {
    const user = userEvent.setup();
    render(<ProjectsExplorer projects={projects} content={projectsContent} />);

    const bookCard = screen
      .getByRole("heading", { level: 3, name: "Book-PAI" })
      .closest("article");
    expect(bookCard).not.toBeNull();
    const trigger = within(bookCard as HTMLElement).getByRole("button", {
      name: "Case Study",
    });

    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Book-PAI" });

    expect(within(dialog).getByText("Technical Case Study")).toBeInTheDocument();
    expect(
      within(dialog).getByRole("heading", { level: 3, name: "Problem" }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("heading", { level: 3, name: "Approach" }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("heading", {
        level: 4,
        name: "Layered system architecture",
      }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        "Conceptual visualization based on the project description.",
      ),
    ).toBeInTheDocument();

    // Verified owner-supplied links open case studies externally; pending
    // labels are never shown alongside real URLs.
    const repositoryLink = within(dialog).getByRole("link", {
      name: "Open Repository",
    });
    expect(repositoryLink).toHaveAttribute(
      "href",
      "https://github.com/Abeersk/Book-PAI",
    );
    expect(repositoryLink).toHaveAttribute("target", "_blank");
    expect(repositoryLink).toHaveAttribute("rel", "noopener noreferrer");
    const demoLink = within(dialog).getByRole("link", { name: "Live Demo" });
    expect(demoLink).toHaveAttribute("href", "https://book-pai.vercel.app/");
    expect(demoLink).toHaveAttribute("target", "_blank");
    expect(demoLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(
      within(dialog).queryByText("Repository URL Pending"),
    ).not.toBeInTheDocument();
    expect(
      within(dialog).queryByText("Demo URL Pending"),
    ).not.toBeInTheDocument();

    // RAG Knowledge Universe: 3 clusters x 19 dots, 19 relevant (MCP).
    expect(
      within(dialog).getByRole("heading", {
        level: 4,
        name: "RAG Knowledge Universe",
      }),
    ).toBeInTheDocument();
    expect(dialog.querySelectorAll("[data-relevant]")).toHaveLength(57);
    expect(dialog.querySelectorAll('[data-relevant="true"]')).toHaveLength(19);
    expect(within(dialog).getByText(projectsContent.rag.defaultResult)).toBeInTheDocument();

    await user.click(
      within(dialog).getByRole("button", { name: "Run sample retrieval" }),
    );
    const resetButton = within(dialog).getByRole("button", {
      name: "Reset retrieval",
    });
    expect(resetButton).toHaveAttribute("aria-pressed", "true");
    expect(within(dialog).getByText(projectsContent.rag.simulatedResult)).toBeInTheDocument();

    await user.click(resetButton);
    expect(within(dialog).getByText(projectsContent.rag.defaultResult)).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });

    // Opens from the preview area overlay and from the title button.
    await user.click(
      screen.getByRole("button", { name: "Open Book-PAI case study" }),
    );
    const secondDialog = await screen.findByRole("dialog", { name: "Book-PAI" });
    await user.click(
      within(secondDialog).getByRole("button", { name: "Close" }),
    );
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Book-PAI" }));
    await screen.findByRole("dialog", { name: "Book-PAI" });
  });

  it("shows the concise MCP Server Engineering case study, attribution, and conceptual architecture", async () => {
    const user = userEvent.setup();
    render(<ProjectsExplorer projects={projects} content={projectsContent} />);

    const mcpCard = screen
      .getByRole("heading", { level: 3, name: "MCP Server Engineering" })
      .closest("article");
    expect(mcpCard).not.toBeNull();
    expect(
      within(mcpCard as HTMLElement).getByText("In Development"),
    ).toBeInTheDocument();
    expect(
      within(mcpCard as HTMLElement).getByRole("link", {
        name: "MCP Server Engineering GitHub",
      }),
    ).toHaveAttribute("href", "https://github.com/Abeersk/learn-mcp");
    expect(mcpCard?.textContent).toContain(
      "I am building a remote MCP server on Cloudflare Workers",
    );

    await user.click(
      within(mcpCard as HTMLElement).getByRole("button", {
        name: "Case Study",
      }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: "MCP Server Engineering",
    });

    for (const heading of [
      "Problem",
      "Solution",
      "Interactive Architecture",
      "Key Features",
      "Technologies Used",
      "Development Focus",
    ]) {
      expect(
        within(dialog).getByRole("heading", { level: 3, name: heading }),
      ).toBeInTheDocument();
    }

    for (const removedHeading of [
      "Approach",
      "Architecture / Workflow",
      "Implemented Features",
      "Learning Objectives",
      "Own Contributions",
      "Current Progress",
      "Future Improvements",
    ]) {
      expect(
        within(dialog).queryByRole("heading", { name: removedHeading }),
      ).not.toBeInTheDocument();
    }

    expect(dialog.textContent).toContain(
      "I am building a remote MCP server on Cloudflare Workers",
    );
    expect(dialog.textContent).toContain(
      "Forked from Panaversity's open-source learn-mcp curriculum (MIT License)",
    );
    expect(dialog.textContent).not.toMatch(
      /\bstep\s*\d|\bsteps\s*\d|learning objective|unimplemented|completion|%/i,
    );
    expect(
      within(dialog).getByRole("link", { name: "Open Repository" }),
    ).toHaveAttribute("href", "https://github.com/Abeersk/learn-mcp");
    expect(
      within(dialog).getByText("Demo URL Pending"),
    ).toHaveAttribute("aria-disabled", "true");

    expect(
      within(dialog).getByRole("heading", {
        level: 4,
        name: "Conceptual MCP architecture",
      }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(projectsContent.visualization.mcpNote),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("button", { name: "MCP Client" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      within(dialog).getByText(
        "A connected MCP client calls the Worker's Streamable HTTP endpoint at /mcp.",
      ),
    ).toBeInTheDocument();
  });

  it("renders repository and demo links only when verified URLs exist", async () => {
    const user = userEvent.setup();
    const linkedProjects: Project[] = projects.map((project) =>
      project.id === "bookpai"
        ? {
            ...project,
            repoUrl: "https://example.com/book-pai",
            demoUrl: "https://example.com/book-pai/demo",
          }
        : project,
    );

    render(
      <ProjectsExplorer projects={linkedProjects} content={projectsContent} />,
    );

    const bookCard = screen
      .getByRole("heading", { level: 3, name: "Book-PAI" })
      .closest("article");
    expect(bookCard).not.toBeNull();

    expect(
      within(bookCard as HTMLElement).getByRole("link", {
        name: "Book-PAI GitHub",
      }),
    ).toHaveAttribute("href", "https://example.com/book-pai");

    await user.click(
      within(bookCard as HTMLElement).getByRole("button", {
        name: "Case Study",
      }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Book-PAI" });

    expect(
      within(dialog).getByRole("link", { name: "Open Repository" }),
    ).toHaveAttribute("href", "https://example.com/book-pai");
    expect(
      within(dialog).getByRole("link", { name: "Live Demo" }),
    ).toHaveAttribute("href", "https://example.com/book-pai/demo");
    expect(
      within(dialog).queryByText("Repository URL Pending"),
    ).not.toBeInTheDocument();
    expect(
      within(dialog).queryByText("Demo URL Pending"),
    ).not.toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Projects without verified URLs show truthful non-link pending labels.
    const autonomousCard = screen
      .getByRole("heading", { level: 3, name: "Autonomous-FTEs" })
      .closest("article");
    expect(autonomousCard).not.toBeNull();
    expect(
      within(autonomousCard as HTMLElement).queryByRole("link"),
    ).not.toBeInTheDocument();
    await user.click(
      within(autonomousCard as HTMLElement).getByRole("button", {
        name: "Case Study",
      }),
    );
    const pendingDialog = await screen.findByRole("dialog", {
      name: "Autonomous-FTEs",
    });
    expect(
      within(pendingDialog).getByText("Repository URL Pending"),
    ).toHaveAttribute("aria-disabled", "true");
    expect(
      within(pendingDialog).getByText("Demo URL Pending"),
    ).toHaveAttribute("aria-disabled", "true");
    expect(
      within(pendingDialog).queryByRole("link", { name: "Open Repository" }),
    ).not.toBeInTheDocument();
    expect(
      within(pendingDialog).queryByRole("link", { name: "Live Demo" }),
    ).not.toBeInTheDocument();
  });
});

describe("ProjectVisualization flow", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    stubMatchMedia(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const stageButton = (name: string) => screen.getByRole("button", { name });

  it("autoplays every 1300ms with pause, resume, replay, and B15 stage continuation", () => {
    render(
      <ProjectVisualization project={bookProject} content={projectsContent} />,
    );

    expect(stageButton("Docs Markdown")).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByText("Source chapters provide the knowledge base."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pause flow" })).toBeInTheDocument();

    advance(1299);
    expect(stageButton("Docs Markdown")).toHaveAttribute("aria-pressed", "true");

    advance(1);
    expect(stageButton("Embeddings")).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByText("Text chunks become numerical vectors."),
    ).toBeInTheDocument();

    // Pause freezes at the current stage.
    fireEvent.click(screen.getByRole("button", { name: "Pause flow" }));
    expect(screen.getByRole("button", { name: "Resume flow" })).toBeInTheDocument();
    advance(5000);
    expect(stageButton("Embeddings")).toHaveAttribute("aria-pressed", "true");

    // Resume continues with the next stage.
    fireEvent.click(screen.getByRole("button", { name: "Resume flow" }));
    expect(screen.getByRole("button", { name: "Pause flow" })).toBeInTheDocument();
    advance(1300);
    expect(stageButton("Qdrant Vector DB")).toHaveAttribute("aria-pressed", "true");

    // Manual stage selection pauses and Play continues from the next stage
    // instead of replaying the selected one (B15).
    fireEvent.click(stageButton("RAG Agent"));
    expect(stageButton("RAG Agent")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Play flow" })).toBeInTheDocument();
    expect(
      screen.getByText("The RAG agent uses retrieved context."),
    ).toBeInTheDocument();
    advance(5000);
    expect(stageButton("RAG Agent")).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Play flow" }));
    advance(1300);
    expect(stageButton("Reader UI")).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByText("Reader sees the contextual response."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pause flow" })).toBeInTheDocument();

    // One final cadence tick completes the flow and offers Replay.
    advance(1300);
    expect(screen.getByRole("button", { name: "Replay flow" })).toBeInTheDocument();
    expect(stageButton("Reader UI")).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Replay flow" }));
    expect(stageButton("Docs Markdown")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Pause flow" })).toBeInTheDocument();
  });

  it("pauses while the document is hidden and continues after visibility returns", () => {
    const originalVisibility = Object.getOwnPropertyDescriptor(
      document,
      "visibilityState",
    );

    try {
      render(
        <ProjectVisualization project={bookProject} content={projectsContent} />,
      );
      expect(stageButton("Docs Markdown")).toHaveAttribute("aria-pressed", "true");

      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => "hidden",
      });
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });

      advance(5000);
      expect(stageButton("Docs Markdown")).toHaveAttribute("aria-pressed", "true");

      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => "visible",
      });
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });

      advance(1300);
      expect(stageButton("Embeddings")).toHaveAttribute("aria-pressed", "true");
    } finally {
      if (originalVisibility) {
        Object.defineProperty(document, "visibilityState", originalVisibility);
      } else {
        delete (document as unknown as Record<string, unknown>).visibilityState;
      }
    }
  });

  it("shows stage 0 without autoplay under reduced motion and steps only on explicit Play", () => {
    stubMatchMedia(true);
    render(
      <ProjectVisualization project={bookProject} content={projectsContent} />,
    );

    expect(stageButton("Docs Markdown")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Play flow" })).toBeInTheDocument();

    advance(5000);
    expect(stageButton("Docs Markdown")).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Play flow" }));
    expect(screen.getByRole("button", { name: "Pause flow" })).toBeInTheDocument();
    advance(1300);
    expect(stageButton("Embeddings")).toHaveAttribute("aria-pressed", "true");
  });

  it("pauses playback when the reduced-motion preference changes live", () => {
    let reduced = false;
    const listeners = new Set<(event: MediaQueryListEvent) => void>();
    const mediaQuery = {
      get matches() {
        return reduced;
      },
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: vi.fn(
        (type: string, listener: EventListenerOrEventListenerObject) => {
          if (type !== "change" || typeof listener !== "function") return;
          listeners.add(listener as (event: MediaQueryListEvent) => void);
        },
      ),
      removeEventListener: vi.fn(
        (type: string, listener: EventListenerOrEventListenerObject) => {
          if (type !== "change" || typeof listener !== "function") return;
          listeners.delete(listener as (event: MediaQueryListEvent) => void);
        },
      ),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    };
    vi.stubGlobal("matchMedia", vi.fn(() => mediaQuery));

    render(
      <ProjectVisualization project={bookProject} content={projectsContent} />,
    );
    expect(screen.getByRole("button", { name: "Pause flow" })).toBeInTheDocument();

    advance(1300);
    expect(stageButton("Embeddings")).toHaveAttribute("aria-pressed", "true");

    act(() => {
      reduced = true;
      listeners.forEach((listener) =>
        listener({
          matches: true,
          media: mediaQuery.media,
        } as MediaQueryListEvent),
      );
    });

    expect(screen.getByRole("button", { name: "Resume flow" })).toBeInTheDocument();
    advance(5000);
    expect(stageButton("Embeddings")).toHaveAttribute("aria-pressed", "true");
  });

  it("uses circuit, MCP, and layered labeling per project", () => {
    const mcpProject = projects[3];
    if (!mcpProject) throw new Error("Expected MCP project fixture");

    const { unmount } = render(
      <ProjectVisualization
        project={autonomousProject}
        content={projectsContent}
      />,
    );
    expect(
      screen.getByRole("heading", { level: 4, name: "Circuit workflow" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("An incoming task starts the workflow."),
    ).toBeInTheDocument();
    unmount();

    const mcpRender = render(
      <ProjectVisualization project={mcpProject} content={projectsContent} />,
    );
    expect(
      screen.getByRole("heading", {
        level: 4,
        name: "Conceptual MCP architecture",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(projectsContent.visualization.mcpNote),
    ).toBeInTheDocument();
    expect(stageButton("MCP Client")).toHaveAttribute("aria-pressed", "true");
    expect(stageButton("MCP Client")).toHaveAttribute("data-state", "active");
    advance(1299);
    expect(stageButton("MCP Client")).toHaveAttribute("aria-pressed", "true");
    advance(1);
    expect(stageButton("Worker /mcp")).toHaveAttribute("aria-pressed", "true");
    expect(stageButton("Worker /mcp")).toHaveAttribute("data-state", "active");
    expect(stageButton("MCP Client")).toHaveAttribute("data-state", "visited");

    // Finish the 5-stage flow so the control offers Replay flow, then restart.
    for (let tick = 0; tick < 4; tick += 1) {
      advance(1300);
    }
    expect(screen.getByRole("button", { name: "Replay flow" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Replay flow" }));
    expect(stageButton("MCP Client")).toHaveAttribute("aria-pressed", "true");
    mcpRender.unmount();

    render(
      <ProjectVisualization project={hackathonProject} content={projectsContent} />,
    );
    expect(
      screen.getByRole("heading", {
        level: 4,
        name: "Layered system architecture",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 4, name: "RAG Knowledge Universe" }),
    ).not.toBeInTheDocument();
  });

  it("renders the pulsing flow packet rail on every project visualization", () => {
    const mcpProject = projects[3];
    if (!mcpProject) throw new Error("Expected MCP project fixture");

    for (const project of [
      bookProject,
      hackathonProject,
      autonomousProject,
      mcpProject,
    ]) {
      const { container, unmount } = render(
        <ProjectVisualization project={project} content={projectsContent} />,
      );
      expect(container.querySelectorAll("[data-flow-track]")).toHaveLength(1);
      const packet = container.querySelector("[data-flow-packet]");
      expect(packet).not.toBeNull();
      expect(packet).toHaveAttribute("data-status", "playing");
      expect(packet?.getAttribute("style")).toContain("--flow-progress: 0%");
      unmount();
    }
  });

  it("clears pending playback timers when unmounted", () => {
    const { unmount } = render(
      <ProjectVisualization project={bookProject} content={projectsContent} />,
    );
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
