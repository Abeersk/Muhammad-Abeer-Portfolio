import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AgentCoreMap } from "@/components/features/agent-core/AgentCoreMap";
import { agentCoreData } from "@/data/agent-core";

const DOT = "\u2022";

let reducedMotion = false;
const reducedMotionListeners = new Set<() => void>();

function installMatchMedia(initialReducedMotion: boolean) {
  reducedMotion = initialReducedMotion;
  reducedMotionListeners.clear();

  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      get matches() {
        return query.includes("prefers-reduced-motion")
          ? reducedMotion
          : false;
      },
      media: query,
      onchange: null,
      addEventListener: (event: string, listener: () => void) => {
        if (event === "change") reducedMotionListeners.add(listener);
      },
      removeEventListener: (event: string, listener: () => void) => {
        if (event === "change") reducedMotionListeners.delete(listener);
      },
      addListener: (listener: () => void) => {
        reducedMotionListeners.add(listener);
      },
      removeListener: (listener: () => void) => {
        reducedMotionListeners.delete(listener);
      },
      dispatchEvent: () => true,
    })),
  );
}

function setReducedMotion(value: boolean) {
  act(() => {
    reducedMotion = value;
    reducedMotionListeners.forEach((listener) => listener());
  });
}

const observers: MockIntersectionObserver[] = [];

class MockIntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin = "";
  readonly thresholds: readonly number[] = [];
  readonly targets = new Set<Element>();
  private readonly callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    observers.push(this);
  }

  observe = (target: Element) => {
    this.targets.add(target);
    this.emit(target, true);
  };

  unobserve = (target: Element) => {
    this.targets.delete(target);
  };

  disconnect = () => {
    this.targets.clear();
  };

  takeRecords = (): IntersectionObserverEntry[] => [];

  emit(target: Element, isIntersecting: boolean) {
    this.callback(
      [
        {
          isIntersecting,
          target,
          boundingClientRect: { top: 0 },
        } as unknown as IntersectionObserverEntry,
      ],
      this as unknown as IntersectionObserver,
    );
  }
}

function setInView(isIntersecting: boolean) {
  const observer = observers.at(-1);
  if (!observer) throw new Error("IntersectionObserver was not created");
  const target = observer.targets.values().next().value as
    | Element
    | undefined;
  if (!target) throw new Error("No observed element");
  act(() => {
    observer.emit(target, isIntersecting);
  });
}

let documentHidden = false;

function setDocumentHidden(value: boolean) {
  documentHidden = value;
  Object.defineProperty(document, "hidden", {
    configurable: true,
    get: () => documentHidden,
  });
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => (documentHidden ? "hidden" : "visible"),
  });
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

function byId<T extends Element = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id}`);
  return element as unknown as T;
}

function status() {
  return byId("agent-trace-status").textContent;
}

function tag() {
  return byId("agent-node-tag").textContent;
}

function title() {
  return byId("agent-node-title").textContent;
}

function node(nodeId: string) {
  return screen.getByRole("button", {
    name: new RegExp(`^${nodeId}:`),
  });
}

function edge(edgeId: string) {
  return byId(`edge-${edgeId}`);
}

function pauseButton() {
  return byId<HTMLButtonElement>("ns-pause-btn");
}

function traceButton() {
  return byId<HTMLButtonElement>("trace-flow-btn");
}

function pill(index: number) {
  return byId(`agent-trace-bar`).querySelector(
    `[data-trace-step="${index}"]`,
  ) as HTMLElement;
}

beforeEach(() => {
  vi.useFakeTimers();
  observers.length = 0;
  documentHidden = false;
  installMatchMedia(false);
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
});

afterEach(() => {
  cleanup();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, "hidden");
  Reflect.deleteProperty(document, "visibilityState");
});

describe("AgentCoreMap orchestration flowchart", () => {
  it("renders the 12-node nervous system, controls, and illustrative labeling", () => {
    render(<AgentCoreMap />);

    expect(
      screen.getByText("Interactive Digital Nervous System"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("AI Agent Orchestration Flow"),
    ).toBeInTheDocument();
    expect(screen.getByText("Illustrative workflow")).toBeInTheDocument();
    expect(screen.getByText(/Illustrative execution/)).toBeInTheDocument();
    expect(screen.getByText(/no live agents or tools run/i)).toBeInTheDocument();

    const svg = byId<SVGSVGElement>("agent-map-svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 760 400");
    expect(svg.querySelectorAll("[data-node]")).toHaveLength(12);
    expect(svg.querySelectorAll("#agent-edges [data-edge]")).toHaveLength(12);
    expect(
      svg.querySelectorAll("#agent-ambient-packets circle"),
    ).toHaveLength(3);
    expect(svg.querySelectorAll("#agent-trace-packets circle")).toHaveLength(
      0,
    );

    const branchGroup = screen.getByRole("group", {
      name: "Tool Required branch",
    });
    expect(branchGroup).toBeInTheDocument();
    const yes = screen.getByRole("button", { name: "Tool: Yes (MCP)" });
    const no = screen.getByRole("button", { name: "Tool: No (Direct)" });
    expect(yes).toHaveAttribute("aria-pressed", "true");
    expect(no).toHaveAttribute("aria-pressed", "false");

    expect(pauseButton()).toHaveAttribute("aria-pressed", "false");
    expect(pauseButton()).toHaveTextContent("Pause");
    expect(byId("ns-replay-btn")).toHaveTextContent("Replay");
    expect(traceButton()).toHaveTextContent("Trace Data Flow");
    expect(traceButton()).toHaveAttribute("aria-busy", "false");

    for (const nodeId of agentCoreData.nodeOrder) {
      expect(node(nodeId)).toBeInTheDocument();
    }

    expect(status()).toBe(`Auto-Cycle ${DOT} 1/9`);
    expect(tag()).toBe("NODE C \u2022 CORE ORCHESTRATOR");
    expect(title()).toBe("AI Agent");
    expect(byId("nervous-system-card")).not.toHaveClass("is-paused");
    expect(node("A")).toHaveAttribute("aria-pressed", "true");

    const pills = byId("agent-trace-bar").querySelectorAll(
      ".trace-step-pill",
    );
    expect(pills).toHaveLength(9);
    expect(byId("agent-trace-bar")).toHaveTextContent("Flow (MCP Path):");

    advance(100);
    expect(tag()).toBe("NODE A \u2022 INGRESS");
    expect(title()).toBe("User Request");
  });

  it("auto-cycles in view, stops on manual selection, supports hover inspection, and resumes coherently", () => {
    render(<AgentCoreMap />);
    advance(100);

    expect(node("A")).toHaveAttribute("aria-pressed", "true");
    expect(pill(0)).toHaveClass("is-current");
    expect(edge("ab")).toHaveClass("is-highlighted");
    expect(edge("ab")).not.toHaveClass("pulse-edge");

    // Hover inspection is ignored until manual override is active.
    fireEvent.mouseEnter(node("F"));
    advance(100);
    expect(status()).toBe(`Auto-Cycle ${DOT} 1/9`);
    expect(title()).toBe("User Request");

    advance(2200);
    expect(status()).toBe(`Auto-Cycle ${DOT} 2/9`);
    expect(node("B")).toHaveAttribute("aria-pressed", "true");
    expect(pill(0)).toHaveClass("is-done");
    expect(pill(1)).toHaveClass("is-current");
    expect(edge("ab")).toHaveClass("is-highlighted");
    expect(edge("ab")).toHaveClass("pulse-edge");
    advance(100);
    expect(tag()).toBe("NODE B \u2022 INTERFACE");

    // Toggle branch? no: select a node manually.
    fireEvent.click(node("E"));
    expect(status()).toBe("Manual");
    expect(node("E")).toHaveAttribute("aria-pressed", "true");
    expect(node("B")).toHaveAttribute("aria-pressed", "false");
    advance(100);
    expect(tag()).toBe("NODE E \u2022 PROTOCOL");
    expect(title()).toBe("MCP / APIs");

    // Manual override stops the auto-cycle.
    advance(5000);
    expect(status()).toBe("Manual");
    expect(node("E")).toHaveAttribute("aria-pressed", "true");

    // Hover inspection now updates the inspector without changing manual mode.
    fireEvent.mouseEnter(node("F"));
    expect(status()).toBe("Inspect");
    expect(node("F")).toHaveAttribute("aria-pressed", "true");
    advance(100);
    expect(tag()).toBe("NODE F \u2022 EXECUTION");

    // Pause freezes the current step and card animations.
    fireEvent.click(pauseButton());
    expect(pauseButton()).toHaveAttribute("aria-pressed", "true");
    expect(pauseButton()).toHaveTextContent("Resume");
    expect(byId("nervous-system-card")).toHaveClass("is-paused");
    expect(status()).toBe("Paused");
    advance(5000);
    expect(status()).toBe("Paused");
    expect(node("F")).toHaveAttribute("aria-pressed", "true");

    // Resume clears both the pause and the manual override.
    fireEvent.click(pauseButton());
    expect(pauseButton()).toHaveAttribute("aria-pressed", "false");
    expect(pauseButton()).toHaveTextContent("Pause");
    expect(byId("nervous-system-card")).not.toHaveClass("is-paused");
    expect(status()).toBe(`Auto-Cycle ${DOT} 2/9`);
    expect(node("B")).toHaveAttribute("aria-pressed", "true");

    advance(2200);
    expect(status()).toBe(`Auto-Cycle ${DOT} 3/9`);
    expect(node("C")).toHaveAttribute("aria-pressed", "true");
    expect(title()).toBe("Application Layer"); // still B's delayed swap pending
    advance(100);
    expect(tag()).toBe("NODE C \u2022 CORE ORCHESTRATOR");
  });

  it("supports keyboard focus and Enter/Space selection on SVG nodes", () => {
    render(<AgentCoreMap />);
    advance(100);

    fireEvent.focus(node("D"));
    expect(status()).toBe("Manual");
    expect(node("D")).toHaveAttribute("aria-pressed", "true");
    advance(100);
    expect(tag()).toBe("NODE D \u2022 DECISION");
    expect(title()).toBe("Tool Required?");

    fireEvent.keyDown(node("E"), { key: "Enter" });
    advance(100);
    expect(node("E")).toHaveAttribute("aria-pressed", "true");
    expect(tag()).toBe("NODE E \u2022 PROTOCOL");

    fireEvent.keyDown(node("J"), { key: " " });
    advance(100);
    expect(node("J")).toHaveAttribute("aria-pressed", "true");
    expect(tag()).toBe("NODE J \u2022 SUPPORT");

    fireEvent.keyDown(node("A"), { key: "Escape" });
    advance(100);
    expect(node("J")).toHaveAttribute("aria-pressed", "true");
  });

  it("runs a No-branch trace at reference cadence with packets, overlapping pulses, done pills, and auto resume", () => {
    render(<AgentCoreMap />);
    advance(100);
    expect(status()).toBe(`Auto-Cycle ${DOT} 1/9`);

    fireEvent.click(
      screen.getByRole("button", { name: "Tool: No (Direct)" }),
    );
    expect(
      screen.getByRole("button", { name: "Tool: No (Direct)" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: "Tool: Yes (MCP)" }),
    ).toHaveAttribute("aria-pressed", "false");
    expect(traceButton()).toHaveTextContent("Tracing...");
    expect(traceButton()).toHaveAttribute("aria-busy", "true");
    expect(byId("agent-trace-bar")).toHaveTextContent("Flow (Direct Path):");
    expect(byId("agent-trace-bar").querySelectorAll(".trace-step-pill")).toHaveLength(
      5,
    );

    advance(0);
    expect(status()).toBe(`Trace ${DOT} 1/5`);
    expect(node("A")).toHaveAttribute("aria-pressed", "true");
    expect(pill(0)).toHaveClass("is-current");
    expect(edge("ab")).toHaveClass("is-highlighted");
    expect(edge("de")).toHaveClass("is-dimmed");
    expect(edge("dh")).not.toHaveClass("is-highlighted");
    expect(edge("dh")).not.toHaveClass("is-dimmed");
    advance(100);
    expect(tag()).toBe("NODE A \u2022 INGRESS");

    // Step 2 at 680ms: B with an ab trace packet and pulse.
    advance(580);
    expect(status()).toBe(`Trace ${DOT} 2/5`);
    expect(node("B")).toHaveAttribute("aria-pressed", "true");
    expect(pill(0)).toHaveClass("is-done");
    expect(pill(1)).toHaveClass("is-current");
    expect(edge("ab")).toHaveClass("pulse-edge");
    expect(
      byId("agent-trace-packets").querySelectorAll("circle"),
    ).toHaveLength(1);

    // Step 3 at 1360ms: C pulses bc while ab's 850ms pulse still overlaps.
    advance(680);
    expect(status()).toBe(`Trace ${DOT} 3/5`);
    expect(node("C")).toHaveAttribute("aria-pressed", "true");
    expect(edge("ab")).toHaveClass("pulse-edge");
    expect(edge("bc")).toHaveClass("pulse-edge");
    expect(
      byId("agent-trace-packets").querySelectorAll("circle"),
    ).toHaveLength(1);

    // ab's 850ms pulse ends at 1530ms while bc remains pulsing.
    advance(170);
    expect(edge("ab")).not.toHaveClass("pulse-edge");
    expect(edge("bc")).toHaveClass("pulse-edge");

    // Remaining steps: D at 2040, H at 2720; trace ends at 3540 (5*680+140).
    advance(2010);
    expect(status()).toBe(`Auto-Cycle ${DOT} 5/5`);
    expect(traceButton()).toHaveTextContent("Trace Data Flow");
    expect(traceButton()).toHaveAttribute("aria-busy", "false");
    expect(node("H")).toHaveAttribute("aria-pressed", "true");
    expect(edge("dh")).toHaveClass("pulse-edge");
    expect(pill(4)).toHaveAttribute("aria-current", "step");
    for (let index = 0; index < 4; index += 1) {
      expect(pill(index)).toHaveClass("is-done");
    }
    expect(pill(4)).toHaveClass("is-current");
    expect(pill(4)).not.toHaveClass("is-done");

    advance(100);
    expect(tag()).toBe("NODE H \u2022 OUTPUT");
    expect(title()).toBe("Response Generation");

    // Auto-cycle continues along the No branch and wraps to User Request.
    advance(2100);
    expect(status()).toBe(`Auto-Cycle ${DOT} 1/5`);
    expect(node("A")).toHaveAttribute("aria-pressed", "true");
    expect(pill(0)).toHaveClass("is-current");
    expect(pill(4)).not.toHaveClass("is-current");
  });

  it("starts paused under reduced motion, emits no packets/SMIL, traces at 320ms, and settles paused", () => {
    installMatchMedia(true);
    render(<AgentCoreMap />);

    expect(pauseButton()).toHaveAttribute("aria-pressed", "true");
    expect(pauseButton()).toHaveTextContent("Resume");
    expect(byId("nervous-system-card")).toHaveClass("is-paused");
    expect(status()).toBe("Paused");
    expect(node("C")).toHaveAttribute("aria-pressed", "true");
    expect(document.getElementById("agent-ambient-packets")).toBeNull();

    advance(5000);
    expect(status()).toBe("Paused");
    expect(node("C")).toHaveAttribute("aria-pressed", "true");

    // Explicit Resume runs one 320ms trace pass without packets or edge pulses.
    fireEvent.click(pauseButton());
    expect(byId("nervous-system-card")).not.toHaveClass("is-paused");
    expect(traceButton()).toHaveTextContent("Tracing...");
    advance(0);
    expect(status()).toBe(`Trace ${DOT} 1/9`);
    expect(tag()).toBe("NODE A \u2022 INGRESS");
    expect(edge("ab")).not.toHaveClass("pulse-edge");

    advance(319);
    expect(status()).toBe(`Trace ${DOT} 1/9`);
    advance(1);
    expect(status()).toBe(`Trace ${DOT} 2/9`);
    expect(node("B")).toHaveAttribute("aria-pressed", "true");
    expect(tag()).toBe("NODE B \u2022 INTERFACE");
    expect(
      byId("agent-trace-packets").querySelectorAll("circle"),
    ).toHaveLength(0);
    expect(document.getElementById("agent-ambient-packets")).toBeNull();

    advance(960); // steps C (640), D (960), E (1280)
    expect(status()).toBe(`Trace ${DOT} 5/9`);
    expect(node("E")).toHaveAttribute("aria-pressed", "true");
    expect(tag()).toBe("NODE E \u2022 PROTOCOL");
    expect(edge("de")).not.toHaveClass("pulse-edge");

    // End timer fires at 9*320 + 140 = 3020ms after trace start.
    advance(1600); // 1280 -> 2880, including H (index 8) at 2560ms
    expect(traceButton()).toHaveTextContent("Tracing...");
    expect(status()).toBe(`Trace ${DOT} 9/9`);
    expect(node("H")).toHaveAttribute("aria-pressed", "true");
    expect(tag()).toBe("NODE H \u2022 OUTPUT");
    expect(edge("ih")).not.toHaveClass("pulse-edge");
    advance(139);
    expect(traceButton()).toHaveTextContent("Tracing...");
    advance(1);
    expect(traceButton()).toHaveTextContent("Trace Data Flow");
    expect(pauseButton()).toHaveAttribute("aria-pressed", "true");
    expect(pauseButton()).toHaveTextContent("Resume");
    expect(byId("nervous-system-card")).toHaveClass("is-paused");
    expect(status()).toBe("Paused");
    expect(node("H")).toHaveAttribute("aria-pressed", "true");
    for (let index = 0; index < 9; index += 1) {
      expect(pill(index)).toHaveClass("is-done");
      expect(pill(index)).not.toHaveClass("is-current");
    }
    expect(
      byId("agent-trace-packets").querySelectorAll("circle"),
    ).toHaveLength(0);

    advance(5000);
    expect(status()).toBe("Paused");
    expect(node("H")).toHaveAttribute("aria-pressed", "true");

    // Manual selection then Replay resets the sequence and traces again.
    fireEvent.click(node("C"));
    expect(status()).toBe("Manual");
    expect(node("C")).toHaveAttribute("aria-pressed", "true");
    expect(byId("nervous-system-card")).toHaveClass("is-paused");
    fireEvent.click(byId("ns-replay-btn"));
    expect(byId("nervous-system-card")).not.toHaveClass("is-paused");
    advance(0);
    expect(status()).toBe(`Trace ${DOT} 1/9`);
    expect(node("A")).toHaveAttribute("aria-pressed", "true");
  });

  it("suspends timers and motion off-screen or in a hidden tab, then resumes", () => {
    render(<AgentCoreMap />);
    advance(100);
    advance(2200);
    expect(status()).toBe(`Auto-Cycle ${DOT} 2/9`);
    expect(node("B")).toHaveAttribute("aria-pressed", "true");
    expect(document.getElementById("agent-ambient-packets")).not.toBeNull();

    setInView(false);
    expect(byId("nervous-system-card")).toHaveClass("is-paused");
    expect(document.getElementById("agent-ambient-packets")).toBeNull();
    advance(5000);
    expect(status()).toBe(`Auto-Cycle ${DOT} 2/9`);
    expect(node("B")).toHaveAttribute("aria-pressed", "true");

    setInView(true);
    expect(byId("nervous-system-card")).not.toHaveClass("is-paused");
    expect(document.getElementById("agent-ambient-packets")).not.toBeNull();
    advance(2200);
    expect(status()).toBe(`Auto-Cycle ${DOT} 3/9`);
    expect(node("C")).toHaveAttribute("aria-pressed", "true");

    setDocumentHidden(true);
    expect(byId("nervous-system-card")).toHaveClass("is-paused");
    expect(document.getElementById("agent-ambient-packets")).toBeNull();
    advance(5000);
    expect(status()).toBe(`Auto-Cycle ${DOT} 3/9`);

    setDocumentHidden(false);
    expect(byId("nervous-system-card")).not.toHaveClass("is-paused");
    expect(document.getElementById("agent-ambient-packets")).not.toBeNull();
    advance(2200);
    expect(status()).toBe(`Auto-Cycle ${DOT} 4/9`);
    expect(node("D")).toHaveAttribute("aria-pressed", "true");
  });

  it("reacts to live reduced-motion changes without auto-resuming when motion returns", () => {
    render(<AgentCoreMap />);
    advance(100);
    expect(status()).toBe(`Auto-Cycle ${DOT} 1/9`);

    setReducedMotion(true);
    expect(byId("nervous-system-card")).toHaveClass("is-paused");
    expect(pauseButton()).toHaveAttribute("aria-pressed", "true");
    expect(pauseButton()).toHaveTextContent("Resume");
    expect(status()).toBe("Paused");
    expect(document.getElementById("agent-ambient-packets")).toBeNull();
    advance(5000);
    expect(status()).toBe("Paused");

    setReducedMotion(false);
    expect(byId("nervous-system-card")).toHaveClass("is-paused");
    expect(status()).toBe("Paused");
    advance(5000);
    expect(status()).toBe("Paused");

    fireEvent.click(pauseButton());
    expect(byId("nervous-system-card")).not.toHaveClass("is-paused");
    expect(status()).toBe(`Auto-Cycle ${DOT} 1/9`);
    advance(2200);
    expect(status()).toBe(`Auto-Cycle ${DOT} 2/9`);
  });

  it("supports explicit Trace Data Flow and Replay controls and clears every timer on unmount", () => {
    const { unmount } = render(<AgentCoreMap />);
    advance(100);
    expect(status()).toBe(`Auto-Cycle ${DOT} 1/9`);

    fireEvent.click(traceButton());
    expect(traceButton()).toHaveTextContent("Tracing...");
    expect(traceButton()).toHaveAttribute("aria-busy", "true");
    advance(0);
    expect(status()).toBe(`Trace ${DOT} 1/9`);
    advance(680);
    expect(status()).toBe(`Trace ${DOT} 2/9`);

    fireEvent.click(byId("ns-replay-btn"));
    expect(traceButton()).toHaveTextContent("Tracing...");
    advance(0);
    expect(status()).toBe(`Trace ${DOT} 1/9`);
    expect(node("A")).toHaveAttribute("aria-pressed", "true");
    advance(680);
    expect(status()).toBe(`Trace ${DOT} 2/9`);

    expect(vi.getTimerCount()).toBeGreaterThan(0);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
