import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { experienceContent } from "@/data/experience";

class VisibleIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = "";
  readonly thresholds = [0];

  constructor(private readonly callback: IntersectionObserverCallback) {}

  observe(target: Element) {
    this.callback(
      [
        {
          isIntersecting: true,
          target,
        } as IntersectionObserverEntry,
      ],
      this,
    );
  }

  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

function stubMatchMedia(reduced: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("prefers-reduced-motion") ? reduced : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("ExperienceSection timeline", () => {
  it("preserves the education journey content and timeline structure", () => {
    stubMatchMedia(false);
    vi.stubGlobal("IntersectionObserver", VisibleIntersectionObserver);

    render(<ExperienceSection />);

    expect(
      screen.getByRole("heading", { level: 2, name: experienceContent.heading }),
    ).toBeInTheDocument();
    expect(screen.getByText(experienceContent.subheading)).toBeInTheDocument();

    for (const entry of experienceContent.entries) {
      expect(
        screen.getByRole("heading", { level: 3, name: entry.title }),
      ).toBeInTheDocument();
      expect(screen.getByText(entry.subtitle)).toBeInTheDocument();
      expect(screen.getByText(entry.description)).toBeInTheDocument();
    }

    const dots = document.querySelectorAll<HTMLElement>("[data-timeline-dot]");
    expect(dots).toHaveLength(experienceContent.entries.length);
    expect([...dots].map((dot) => dot.dataset.tone)).toEqual([
      "blue",
      "indigo",
      "purple",
    ]);
    for (const dot of dots) {
      expect(dot).toHaveAttribute("aria-hidden", "true");
    }

    expect(screen.getByText(experienceContent.quote)).toBeInTheDocument();
    expect(screen.getByText(experienceContent.signature)).toBeInTheDocument();
    expect(screen.getByText(experienceContent.location)).toBeInTheDocument();

    const timeline = document.querySelector<HTMLElement>(".timeline-flow");
    expect(timeline).not.toBeNull();
    expect(timeline?.querySelector(".timeline-flow-pulse")).not.toBeNull();
  });

  it("runs the energy flow only while visible and motion is allowed", async () => {
    stubMatchMedia(false);
    vi.stubGlobal("IntersectionObserver", VisibleIntersectionObserver);

    render(<ExperienceSection />);

    await waitFor(() => {
      expect(
        document.querySelector(".timeline-flow"),
      ).toHaveAttribute("data-timeline-flow", "running");
    });
  });

  it("starts idle when reduced motion is requested", async () => {
    stubMatchMedia(true);
    vi.stubGlobal("IntersectionObserver", VisibleIntersectionObserver);

    render(<ExperienceSection />);

    await waitFor(() => {
      expect(
        document.querySelector(".timeline-flow"),
      ).toHaveAttribute("data-timeline-flow", "idle");
    });
  });

  it("measures dot positions along the line to sync illumination delays", async () => {
    stubMatchMedia(false);
    vi.stubGlobal("IntersectionObserver", VisibleIntersectionObserver);

    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        const makeRect = (top: number, height: number) =>
          ({
            top,
            bottom: top + height,
            height,
            left: 0,
            right: 0,
            width: 0,
            x: 0,
            y: top,
            toJSON: () => ({}),
          }) as DOMRect;

        if (this.classList.contains("timeline-flow")) {
          return makeRect(100, 400);
        }
        if (this.hasAttribute("data-timeline-dot")) {
          const tone = this.getAttribute("data-tone");
          const top = tone === "blue" ? 114 : tone === "indigo" ? 293 : 453;
          return makeRect(top, 14);
        }
        return makeRect(0, 0);
      },
    );

    render(<ExperienceSection />);

    const timeline = document.querySelector<HTMLElement>(".timeline-flow");
    await waitFor(() => {
      expect(timeline?.style.getPropertyValue("--timeline-line-height")).toBe(
        "400px",
      );
    });

    const dots = [
      ...document.querySelectorAll<HTMLElement>("[data-timeline-dot]"),
    ];
    // Centers at 21 / 200 / 360 px inside the 400 px line, scaled to the
    // 2400 ms pulse travel time.
    expect(
      dots.map((dot) => dot.style.getPropertyValue("--timeline-dot-delay")),
    ).toEqual(["126ms", "1200ms", "2160ms"]);
  });
});
