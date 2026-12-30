import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AutomationPlayground } from "@/components/features/playground/AutomationPlayground";
import { AutomationProvider } from "@/components/features/playground/AutomationProvider";
import { BusinessDiscovery } from "@/components/features/playground/BusinessDiscovery";
import { AUTOMATION_STEP_MS } from "@/components/features/playground/useAutomationPlayback";
import {
  automationPlaygroundCopy,
  businessDiscoveryStages,
  standardScenarios,
} from "@/data/automation-playground";

const copy = automationPlaygroundCopy;

type ObserverRecord = {
  callback: IntersectionObserverCallback;
  targets: Set<Element>;
};

let observerRecords: ObserverRecord[] = [];

class MockIntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin = "";
  readonly thresholds: readonly number[] = [];
  private readonly record: ObserverRecord;

  constructor(callback: IntersectionObserverCallback) {
    this.record = { callback, targets: new Set() };
    observerRecords.push(this.record);
  }

  observe = (target: Element) => {
    this.record.targets.add(target);
  };

  unobserve = (target: Element) => {
    this.record.targets.delete(target);
  };

  disconnect = () => {
    this.record.targets.clear();
  };

  takeRecords = (): IntersectionObserverEntry[] => [];
}

function emitIntersection(
  isIntersecting: boolean,
  predicate: (target: Element) => boolean = () => true,
) {
  act(() => {
    for (const record of [...observerRecords]) {
      for (const target of [...record.targets]) {
        if (!predicate(target)) continue;
        record.callback(
          [
            {
              isIntersecting,
              target,
              boundingClientRect: { top: isIntersecting ? 0 : 900 },
            } as unknown as IntersectionObserverEntry,
          ],
          {} as IntersectionObserver,
        );
      }
    }
  });
}

function stageIs(scenarioId: string) {
  return (target: Element) =>
    target.getAttribute("data-scenario") === scenarioId;
}

function stageElement(): HTMLElement {
  const panel = document.querySelector<HTMLElement>('[role="tabpanel"]');
  if (!panel) throw new Error("Expected the scenario tabpanel");
  return panel;
}

function status(): string | null {
  return (
    stageElement()
      .querySelector<HTMLElement>("[data-playground-status]")
      ?.getAttribute("data-playground-status") ?? null
  );
}

function progressValue(): string | null {
  return screen.getByRole("progressbar").getAttribute("aria-valuenow");
}

function timelineStates(): (string | null)[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>("[data-step-state]"),
  ).map((node) => node.getAttribute("data-step-state"));
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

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

function stubLiveMatchMedia(initialReduced: boolean) {
  let reduced = initialReduced;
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

  return {
    setReduced(next: boolean) {
      reduced = next;
      act(() => {
        listeners.forEach((listener) =>
          listener({
            matches: next,
            media: mediaQuery.media,
          } as MediaQueryListEvent),
        );
      });
    },
  };
}

function setDocumentHidden(hidden: boolean) {
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => (hidden ? "hidden" : "visible"),
  });
  Object.defineProperty(document, "hidden", {
    configurable: true,
    get: () => hidden,
  });
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

function resetDocumentVisibility() {
  delete (document as unknown as Record<string, unknown>).visibilityState;
  delete (document as unknown as Record<string, unknown>).hidden;
}

function renderPlayground() {
  return render(
    <AutomationProvider>
      <AutomationPlayground />
    </AutomationProvider>,
  );
}

function getScenarioData(id: "email" | "knowledge" | "inventory") {
  const scenario = standardScenarios.find((item) => item.id === id);
  if (!scenario) throw new Error(`Missing scenario ${id}`);
  return scenario;
}

describe("AutomationPlayground standard scenarios", () => {
  beforeEach(() => {
    observerRecords = [];
    vi.useFakeTimers();
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    stubMatchMedia(false);
  });

  afterEach(() => {
    resetDocumentVisibility();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("renders accessible tabs, the initial Email scenario, labelled demo notice, and idle controls", () => {
    renderPlayground();

    const tablist = screen.getByRole("tablist", {
      name: copy.scenarioGroupLabel,
    });
    const tabs = within(tablist).getAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent?.trim())).toEqual([
      "Email Automation",
      "AI Knowledge Assistant",
      "Smart Inventory",
    ]);

    const emailTab = screen.getByRole("tab", { name: "Email Automation" });
    expect(emailTab).toHaveAttribute("aria-selected", "true");
    expect(emailTab).toHaveAttribute("id", "scenario-tab-email");
    expect(emailTab).toHaveAttribute("aria-controls", "automation-stage-panel");
    expect(emailTab).toHaveAttribute("tabindex", "0");
    expect(
      screen.getByRole("tab", { name: "AI Knowledge Assistant" }),
    ).toHaveAttribute("aria-selected", "false");
    expect(
      screen.getByRole("tab", { name: "AI Knowledge Assistant" }),
    ).toHaveAttribute("tabindex", "-1");
    expect(
      screen.getByRole("button", { name: copy.businessTabLabel }),
    ).toBeInTheDocument();

    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveAttribute("aria-labelledby", "scenario-tab-email");
    expect(panel).toHaveAttribute("data-scenario", "email");
    expect(panel).toHaveAttribute("data-personalized", "false");
    expect(
      panel.querySelector("[data-playground-status]"),
    ).toHaveAttribute("data-playground-status", "idle");

    const email = getScenarioData("email");
    expect(
      screen.getByRole("heading", { level: 3, name: email.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(email.description)).toBeInTheDocument();
    for (const badge of copy.demoBadges) {
      expect(panel.textContent).toContain(badge);
    }
    expect(panel.textContent).toContain(email.sampleNotice);

    // Left sample input, center processing core, and right result placeholder.
    expect(
      screen.getByRole("heading", { name: copy.inputHeading }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: copy.processingHeading }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: copy.outputHeading }),
    ).toBeInTheDocument();
    expect(screen.getByText(email.input.title)).toBeInTheDocument();
    expect(screen.getByText(email.input.fields[1]!.value)).toBeInTheDocument();
    expect(
      screen.getByTestId("playground-result-placeholder"),
    ).toHaveTextContent(copy.stateMessages.outputIdleTitle);

    const timeline = screen.getByRole("list", { name: copy.timelineLabel });
    const steps = within(timeline).getAllByRole("listitem");
    expect(steps).toHaveLength(email.steps.length);
    email.steps.forEach((step, index) => {
      expect(steps[index]).toHaveTextContent(step.label);
      expect(steps[index]).toHaveAttribute("data-step-state", "pending");
    });

    expect(status()).toBe("idle");
    expect(progressValue()).toBe("0");
    expect(
      screen.getByRole("button", { name: copy.runLabel }),
    ).toBeEnabled();
    expect(
      screen.getByRole("button", { name: copy.replayLabel }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: copy.resetLabel }),
    ).toBeDisabled();
    expect(screen.queryByTestId("playground-result")).not.toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("switches between all standard scenarios by click and roving keyboard navigation", () => {
    renderPlayground();

    const emailTab = screen.getByRole("tab", { name: "Email Automation" });
    emailTab.focus();
    fireEvent.keyDown(emailTab, { key: "ArrowRight" });

    const knowledgeTab = screen.getByRole("tab", {
      name: "AI Knowledge Assistant",
    });
    expect(knowledgeTab).toHaveAttribute("aria-selected", "true");
    expect(knowledgeTab).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveAttribute(
      "data-scenario",
      "knowledge",
    );

    fireEvent.keyDown(knowledgeTab, { key: "End" });
    const inventoryTab = screen.getByRole("tab", { name: "Smart Inventory" });
    expect(inventoryTab).toHaveAttribute("aria-selected", "true");
    expect(inventoryTab).toHaveFocus();

    // Arrow navigation wraps around the tablist.
    fireEvent.keyDown(inventoryTab, { key: "ArrowRight" });
    expect(emailTab).toHaveAttribute("aria-selected", "true");
    expect(emailTab).toHaveFocus();

    fireEvent.keyDown(emailTab, { key: "ArrowLeft" });
    expect(inventoryTab).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(inventoryTab, { key: "Home" });
    expect(emailTab).toHaveAttribute("aria-selected", "true");
    expect(emailTab).toHaveFocus();

    // Every standard scenario shows its own distinct data, inputs, and steps.
    for (const scenario of standardScenarios) {
      fireEvent.click(screen.getByRole("tab", { name: scenario.label }));
      const panel = stageElement();
      expect(panel).toHaveAttribute("data-scenario", scenario.id);
      expect(panel).toHaveAttribute("aria-labelledby", `scenario-tab-${scenario.id}`);
      expect(status()).toBe("idle");
      expect(panel.textContent).toContain(scenario.title);
      expect(panel.textContent).toContain(scenario.sampleNotice);
      expect(panel.textContent).toContain(scenario.input.title);
      for (const field of scenario.input.fields) {
        expect(panel.textContent).toContain(field.value);
      }
      const steps = within(
        screen.getByRole("list", { name: copy.timelineLabel }),
      ).getAllByRole("listitem");
      expect(steps.map((step) => step.getAttribute("data-step-state"))).toEqual(
        scenario.steps.map(() => "pending"),
      );
      scenario.steps.forEach((step, index) => {
        expect(steps[index]).toHaveTextContent(step.label);
      });
    }

    // Inventory is described as deterministic rules, with no implied live AI.
    fireEvent.click(screen.getByRole("tab", { name: "Smart Inventory" }));
    const inventory = stageElement();
    expect(inventory.textContent).toContain("rules evaluated locally");
    expect(inventory.textContent).toMatch(/no AI model/i);
    expect(inventory.textContent).toMatch(/deterministic rules only/i);
    // No hidden playback starts without viewport entry.
    advance(10_000);
    expect(status()).toBe("idle");
  });

  it("runs the automatic intro once on first view, then leaves later tabs idle until Run is pressed", () => {
    renderPlayground();

    emitIntersection(true, stageIs("email"));
    expect(status()).toBe("running");
    expect(progressValue()).toBe("20");
    expect(timelineStates()).toEqual([
      "active",
      "pending",
      "pending",
      "pending",
      "pending",
    ]);
    expect(
      screen.getByRole("button", { name: copy.runningLabel }),
    ).toBeDisabled();
    expect(vi.getTimerCount()).toBe(1);

    advance(AUTOMATION_STEP_MS);
    expect(status()).toBe("running");
    expect(progressValue()).toBe("40");
    expect(timelineStates()).toEqual([
      "done",
      "active",
      "pending",
      "pending",
      "pending",
    ]);
    expect(screen.getByTestId("playground-result-placeholder")).toHaveTextContent(
      copy.stateMessages.runningTitle,
    );

    advance(AUTOMATION_STEP_MS * 4);
    expect(status()).toBe("complete");
    expect(progressValue()).toBe("100");
    expect(timelineStates()).toEqual(Array(5).fill("done"));
    expect(vi.getTimerCount()).toBe(0);

    const email = getScenarioData("email");
    const result = screen.getByTestId("playground-result");
    expect(result).toHaveTextContent(email.result.badge);
    expect(result).toHaveTextContent(email.result.title);
    expect(result).toHaveTextContent(email.result.summary);
    expect(result).toHaveTextContent("Extracted context");
    expect(result).toHaveTextContent("Suggested draft");
    expect(result).toHaveTextContent("Hi Maya");
    expect(result).toHaveTextContent("Review checklist");
    expect(result).toHaveTextContent(email.result.footer ?? "");
    expect(
      screen.getByRole("button", { name: copy.replayLabel }),
    ).toBeEnabled();
    expect(
      screen.getByRole("button", { name: copy.resetLabel }),
    ).toBeEnabled();

    // A later tab receives no second automatic intro.
    fireEvent.click(
      screen.getByRole("tab", { name: "AI Knowledge Assistant" }),
    );
    expect(status()).toBe("idle");
    emitIntersection(true, stageIs("knowledge"));
    expect(status()).toBe("idle");
    expect(progressValue()).toBe("0");
    expect(vi.getTimerCount()).toBe(0);

    // Manual Run works once the stage is in view.
    fireEvent.click(screen.getByRole("button", { name: copy.runLabel }));
    expect(status()).toBe("running");
    expect(progressValue()).toBe("20");
    expect(vi.getTimerCount()).toBe(1);

    advance(AUTOMATION_STEP_MS * 5);
    expect(status()).toBe("complete");
    expect(progressValue()).toBe("100");
    const knowledge = getScenarioData("knowledge");
    const knowledgeResult = screen.getByTestId("playground-result");
    expect(knowledgeResult).toHaveTextContent(knowledge.result.title);
    expect(knowledgeResult).toHaveTextContent(knowledge.result.badge);
    expect(knowledgeResult).toHaveTextContent("Sample references");
    expect(knowledgeResult).toHaveTextContent("Returns Policy");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("pauses off-screen and in hidden tabs, resumes remaining time, and supports replay, reset, and cleanup", () => {
    const { unmount } = renderPlayground();

    emitIntersection(true, stageIs("email"));
    advance(AUTOMATION_STEP_MS);
    expect(status()).toBe("running");
    expect(progressValue()).toBe("40");
    expect(vi.getTimerCount()).toBe(1);

    // Off-screen pauses and cancels the pending timer.
    emitIntersection(false, stageIs("email"));
    expect(vi.getTimerCount()).toBe(0);
    advance(10_000);
    expect(status()).toBe("running");
    expect(progressValue()).toBe("40");

    // Returning to view resumes from the paused step.
    emitIntersection(true, stageIs("email"));
    expect(vi.getTimerCount()).toBe(1);
    advance(AUTOMATION_STEP_MS);
    expect(progressValue()).toBe("60");

    // A hidden browser tab pauses the same way.
    setDocumentHidden(true);
    expect(vi.getTimerCount()).toBe(0);
    advance(10_000);
    expect(status()).toBe("running");
    expect(progressValue()).toBe("60");

    setDocumentHidden(false);
    advance(AUTOMATION_STEP_MS * 3);
    expect(status()).toBe("complete");
    expect(progressValue()).toBe("100");
    expect(screen.getByTestId("playground-result")).toBeInTheDocument();

    // Replay restarts from step one and Reset cancels and returns to idle.
    fireEvent.click(screen.getByRole("button", { name: copy.replayLabel }));
    expect(status()).toBe("running");
    expect(progressValue()).toBe("20");
    expect(vi.getTimerCount()).toBe(1);
    advance(AUTOMATION_STEP_MS * 2);
    expect(progressValue()).toBe("60");

    fireEvent.click(screen.getByRole("button", { name: copy.resetLabel }));
    expect(status()).toBe("idle");
    expect(progressValue()).toBe("0");
    expect(vi.getTimerCount()).toBe(0);
    expect(
      screen.getByRole("button", { name: copy.replayLabel }),
    ).toBeDisabled();
    expect(screen.getByTestId("playground-result-placeholder")).toBeInTheDocument();

    // Switching tabs cancels a running scenario's timer.
    fireEvent.click(screen.getByRole("button", { name: copy.runLabel }));
    expect(vi.getTimerCount()).toBe(1);
    fireEvent.click(screen.getByRole("tab", { name: "Smart Inventory" }));
    expect(status()).toBe("idle");
    expect(vi.getTimerCount()).toBe(0);

    // Unmounting mid-run also cancels timers.
    emitIntersection(true, stageIs("inventory"));
    fireEvent.click(screen.getByRole("button", { name: copy.runLabel }));
    expect(status()).toBe("running");
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps a manual run suspended until the stage enters view", () => {
    // Regression guard for the playback hook: a manual run started while
    // suspended stays running (no timer) and starts its timer once in view.
    renderPlayground();

    fireEvent.click(screen.getByRole("button", { name: copy.runLabel }));
    expect(status()).toBe("running");
    expect(progressValue()).toBe("20");
    expect(vi.getTimerCount()).toBe(0);

    emitIntersection(true, stageIs("email"));
    // The in-view effect consumes the one-time intro; either way a timer is
    // scheduled and playback reaches completion.
    expect(vi.getTimerCount()).toBe(1);
    advance(AUTOMATION_STEP_MS * 5);
    expect(status()).toBe("complete");
    expect(progressValue()).toBe("100");
  });
});

describe("AutomationPlayground reduced motion", () => {
  beforeEach(() => {
    observerRecords = [];
    vi.useFakeTimers();
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  });

  afterEach(() => {
    resetDocumentVisibility();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("completes intro and manual runs instantly without scheduling timers", () => {
    stubMatchMedia(true);
    renderPlayground();

    emitIntersection(true, stageIs("email"));
    expect(status()).toBe("complete");
    expect(progressValue()).toBe("100");
    expect(vi.getTimerCount()).toBe(0);
    expect(screen.getByTestId("playground-result")).toHaveTextContent(
      getScenarioData("email").result.title,
    );

    fireEvent.click(screen.getByRole("tab", { name: "Smart Inventory" }));
    expect(status()).toBe("idle");
    emitIntersection(true, stageIs("inventory"));
    expect(status()).toBe("idle");

    fireEvent.click(screen.getByRole("button", { name: copy.runLabel }));
    expect(status()).toBe("complete");
    expect(progressValue()).toBe("100");
    expect(vi.getTimerCount()).toBe(0);
    expect(screen.getByTestId("playground-result")).toHaveTextContent(
      getScenarioData("inventory").result.title,
    );

    fireEvent.click(screen.getByRole("button", { name: copy.resetLabel }));
    expect(status()).toBe("idle");
    expect(progressValue()).toBe("0");
  });

  it("settles an in-progress run immediately when reduced motion turns on live", () => {
    const media = stubLiveMatchMedia(false);
    renderPlayground();

    emitIntersection(true, stageIs("email"));
    expect(status()).toBe("running");
    advance(AUTOMATION_STEP_MS);
    expect(progressValue()).toBe("40");
    expect(vi.getTimerCount()).toBe(1);

    media.setReduced(true);
    expect(status()).toBe("complete");
    expect(progressValue()).toBe("100");
    expect(vi.getTimerCount()).toBe(0);
    expect(screen.getByTestId("playground-result")).toBeInTheDocument();
  });
});

describe("BusinessDiscovery", () => {
  beforeEach(() => {
    observerRecords = [];
    vi.useFakeTimers();
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    stubMatchMedia(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  function renderDiscovery() {
    return render(
      <AutomationProvider>
        <BusinessDiscovery />
      </AutomationProvider>,
    );
  }

  it("renders the five problem-first stages, auto-advances while in view, and hands control to the visitor", () => {
    renderDiscovery();

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: copy.discovery.heading,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(copy.discovery.eyebrow)).toBeInTheDocument();
    expect(screen.getByText(copy.discovery.description)).toBeInTheDocument();
    expect(screen.getByText(copy.discovery.approachLabel)).toBeInTheDocument();
    expect(screen.getByText(copy.discovery.supportingText)).toBeInTheDocument();

    const stageList = screen.getByRole("list", {
      name: copy.discovery.stagesLabel,
    });
    const stageButtons = within(stageList).getAllByRole("button");
    expect(stageButtons).toHaveLength(5);
    businessDiscoveryStages.forEach((stage, index) => {
      expect(stageButtons[index]).toHaveTextContent(stage.title);
      expect(stageButtons[index]).toHaveAttribute(
        "aria-pressed",
        index === 0 ? "true" : "false",
      );
      expect(stageButtons[index]).toHaveAttribute(
        "aria-controls",
        "discovery-stage-detail",
      );
    });
    expect(screen.getByTestId("discovery-stage-detail")).toHaveTextContent(
      businessDiscoveryStages[0]!.description,
    );

    // Before entering view, no automatic sequence runs.
    advance(10_000);
    expect(
      screen.getByTestId("discovery-stage-detail"),
    ).toHaveTextContent(businessDiscoveryStages[0]!.title);

    emitIntersection(true, (target) =>
      target.getAttribute("data-testid") === "business-discovery",
    );
    advance(3200);
    expect(
      screen.getByTestId("discovery-stage-detail"),
    ).toHaveTextContent(businessDiscoveryStages[1]!.title);
    expect(stageButtons[1]).toHaveAttribute("aria-pressed", "true");
    advance(3200);
    expect(
      screen.getByTestId("discovery-stage-detail"),
    ).toHaveTextContent(businessDiscoveryStages[2]!.title);

    // Hovering selects immediately and stops the automatic advance.
    fireEvent.mouseEnter(stageButtons[3]!);
    expect(vi.getTimerCount()).toBe(0);
    expect(stageButtons[3]!).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("discovery-stage-detail")).toHaveTextContent(
      businessDiscoveryStages[3]!.description,
    );
    advance(20_000);
    expect(stageButtons[3]!).toHaveAttribute("aria-pressed", "true");
    expect(stageButtons[2]!).toHaveAttribute("aria-pressed", "false");

    // Keyboard focus and click select as well.
    act(() => {
      stageButtons[4]?.focus();
    });
    expect(stageButtons[4]!).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("discovery-stage-detail")).toHaveTextContent(
      businessDiscoveryStages[4]!.title,
    );
    fireEvent.click(stageButtons[0]!);
    expect(stageButtons[0]!).toHaveAttribute("aria-pressed", "true");
    advance(10_000);
    expect(stageButtons[0]!).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("discovery-stage-detail")).toHaveTextContent(
      businessDiscoveryStages[0]!.title,
    );

    // Primary CTA opens the shared Business Solutions Explorer.
    fireEvent.click(
      screen.getByRole("button", { name: copy.discovery.ctaLabel }),
    );
    expect(
      screen.getByRole("dialog", { name: "Explore Solutions for Your Business" }),
    ).toBeInTheDocument();
  });

  it("does not auto-advance when reduced motion is preferred", () => {
    stubMatchMedia(true);
    renderDiscovery();

    emitIntersection(true, (target) =>
      target.getAttribute("data-testid") === "business-discovery",
    );
    advance(10_000);
    expect(
      screen.getByTestId("discovery-stage-detail"),
    ).toHaveTextContent(businessDiscoveryStages[0]!.title);
    expect(vi.getTimerCount()).toBe(0);
  });
});
