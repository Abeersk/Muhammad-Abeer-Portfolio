import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("sonner", () => ({
  toast: vi.fn(),
}));

import { SimulatorPanel } from "@/components/features/simulator/SimulatorPanel";
import { SimulatorSection } from "@/components/sections/SimulatorSection";
import { simulatorContent, simulatorScenarios } from "@/data/simulator";
import type {
  SimulatorScenario,
  SimulatorScenarioId,
  SimulatorStepState,
} from "@/types/portfolio";
import { toast } from "sonner";

let intersectionCallback: IntersectionObserverCallback | null = null;
let observedTargets: Element[] = [];

class MockIntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin = "";
  readonly thresholds: readonly number[] = [];

  constructor(private readonly callback: IntersectionObserverCallback) {
    intersectionCallback = callback;
  }

  observe = (target: Element) => {
    observedTargets.push(target);
    this.emit(target, true);
  };

  unobserve = () => {};
  disconnect = () => {};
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
  const callback = intersectionCallback;
  const target = observedTargets[observedTargets.length - 1];
  if (!callback || !target) {
    throw new Error("IntersectionObserver was not attached");
  }
  act(() => {
    callback(
      [
        {
          isIntersecting,
          target,
          boundingClientRect: { top: 0 },
        } as unknown as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver,
    );
  });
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

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getScenario(id: SimulatorScenarioId): SimulatorScenario {
  const scenario = simulatorScenarios.find((item) => item.id === id);
  if (!scenario) throw new Error(`Missing simulator scenario: ${id}`);
  return scenario;
}

const scenariosById: Record<SimulatorScenarioId, SimulatorScenario> = {
  spec: getScenario("spec"),
  mcp: getScenario("mcp"),
  rag: getScenario("rag"),
  error: getScenario("error"),
};

function scenarioButton(id: SimulatorScenarioId): HTMLButtonElement {
  const scenario = scenariosById[id];
  return screen.getByRole("button", {
    name: new RegExp(escapeRegExp(scenario.title)),
  });
}

function requiredElement(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Expected #${id} to exist`);
  return element;
}

function stateText() {
  return requiredElement("agent-status");
}

function runtimeText() {
  return requiredElement("agent-latency");
}

function requestJson() {
  return requiredElement("json-request");
}

function responseJson() {
  return requiredElement("json-response");
}

function consoleLogLines(): HTMLParagraphElement[] {
  return Array.from(
    requiredElement("console-logs").querySelectorAll("p"),
  ) as HTMLParagraphElement[];
}

function stepNodes(): HTMLElement[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>("#workflow-nodes [data-step]"),
  );
}

function expectStepStates(expected: readonly SimulatorStepState[]) {
  expect(stepNodes().map((node) => node.dataset.state)).toEqual(expected);
}

function expectedStepStates(
  scenario: SimulatorScenario,
  revealed: number,
): SimulatorStepState[] {
  return simulatorContent.steps.map((_, index) => {
    if (index >= revealed) return "pending";
    return scenario.isError && index >= simulatorContent.errorFromLogIndex
      ? "error"
      : "active";
  });
}

function retryButton() {
  return screen.getByRole("button", {
    name: "Recover & Retry",
  }) as HTMLButtonElement;
}

function replayButton() {
  return screen.getByRole("button", { name: "Replay" }) as HTMLButtonElement;
}

let now = 0;

function advance(ms: number) {
  now += ms;
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

function completeRunFrom(revealed: number, total = 5) {
  for (let index = revealed; index < total; index++) {
    advance(simulatorContent.cadenceMs);
  }
  advance(simulatorContent.cadenceMs);
}

function completeRun() {
  completeRunFrom(0);
}

beforeEach(() => {
  now = 0;
  intersectionCallback = null;
  observedTargets = [];
  vi.useFakeTimers();
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.mocked(toast).mockClear();
});

afterEach(() => {
  resetDocumentVisibility();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("SimulatorSection and initial idle state", () => {
  it("preserves the reference heading, simulated notice, controls, pipeline, console, and JSON defaults", () => {
    render(<SimulatorSection />);

    const region = screen.getByRole("region", {
      name: simulatorContent.title,
    });
    expect(region).toHaveAttribute("id", "simulator");

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: simulatorContent.title,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(simulatorContent.badgeLabel)).toBeInTheDocument();
    expect(
      screen.getByText(simulatorContent.description),
    ).toBeInTheDocument();
    expect(
      screen.getByText(simulatorContent.simulatedNotice),
    ).toBeInTheDocument();

    const select = screen.getByRole("combobox", { name: "Scenario:" });
    expect(select).toHaveValue("spec");
    expect(
      within(select)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(simulatorScenarios.map((scenario) => scenario.optionLabel));

    for (const scenario of simulatorScenarios) {
      const button = scenarioButton(scenario.id);
      expect(button).toHaveAttribute("aria-pressed", "false");
      expect(button).toHaveTextContent(scenario.title);
      expect(button).toHaveTextContent(scenario.description);
    }

    const pipeline = screen.getByRole("list", {
      name: simulatorContent.pipelineLabel,
    });
    expect(within(pipeline).getAllByRole("listitem")).toHaveLength(5);
    expectStepStates(["pending", "pending", "pending", "pending", "pending"]);
    simulatorContent.steps.forEach((step, index) => {
      const node = stepNodes()[index];
      expect(node).toHaveTextContent(`STEP ${step.step}`);
      expect(node).toHaveTextContent(step.label);
      expect(node).toHaveTextContent(simulatorContent.stepStateLabels.pending);
    });

    const log = screen.getByRole("log", { name: simulatorContent.logsLabel });
    expect(log).toHaveAttribute("aria-live", "polite");
    expect(consoleLogLines().map((line) => line.textContent)).toEqual([
      ...simulatorContent.readyLogs,
    ]);
    for (const line of consoleLogLines()) {
      expect(line).toHaveClass("text-gray-400");
    }

    expect(stateText()).toHaveTextContent("IDLE");
    expect(stateText()).toHaveAttribute("data-status", "idle");
    expect(stateText()).toHaveClass("text-emerald-400", "font-semibold");
    expect(runtimeText()).toHaveTextContent("0ms");

    expect(requestJson().textContent).toBe(
      JSON.stringify(simulatorContent.initialRequest, null, 2),
    );
    expect(responseJson().textContent).toBe(
      JSON.stringify(simulatorContent.initialResponse, null, 2),
    );
    expect(screen.getByText("MCP JSON Request")).toBeInTheDocument();
    expect(screen.getByText("MCP JSON Response")).toBeInTheDocument();

    expect(retryButton()).toBeDisabled();
    expect(replayButton()).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Reset simulator" }),
    ).toBeEnabled();

    const panel = document.querySelector<HTMLElement>(
      '[data-simulator-mode="client-side-mock"]',
    );
    expect(panel).not.toBeNull();
    expect(panel).toHaveAttribute("data-simulator-status", "idle");
    expect(panel).toHaveAttribute("data-simulator-paused", "false");

    const ids = Array.from(document.querySelectorAll("[id]")).map(
      (element) => element.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe.each(simulatorScenarios)(
  "scenario $id",
  (scenario: SimulatorScenario) => {
    it("runs five logs and stages every 320ms with the correct loading, final status, JSON, and error styling", () => {
      render(<SimulatorPanel />);
      const select = screen.getByRole("combobox", { name: "Scenario:" });

      fireEvent.click(scenarioButton(scenario.id));

      expect(select).toHaveValue(scenario.id);
      expect(scenarioButton(scenario.id)).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      for (const other of simulatorScenarios) {
        if (other.id !== scenario.id) {
          expect(scenarioButton(other.id)).toHaveAttribute(
            "aria-pressed",
            "false",
          );
        }
      }

      expect(stateText()).toHaveTextContent("LOADING...");
      expect(stateText()).toHaveAttribute("data-status", "running");
      expect(stateText()).toHaveClass(
        "text-amber-400",
        "font-semibold",
        "animate-pulse",
      );
      expect(runtimeText()).toHaveTextContent("0ms");
      expect(requestJson().textContent).toBe(
        JSON.stringify(scenario.request, null, 2),
      );
      expect(responseJson().textContent).toBe(
        JSON.stringify(simulatorContent.pendingResponse, null, 2),
      );
      expect(consoleLogLines()).toHaveLength(0);
      expectStepStates(expectedStepStates(scenario, 0));
      expect(replayButton()).toBeEnabled();
      if (scenario.isError) {
        expect(retryButton()).toBeEnabled();
      } else {
        expect(retryButton()).toBeDisabled();
      }
      expect(vi.getTimerCount()).toBe(1);

      scenario.logs.forEach((logLine, index) => {
        advance(simulatorContent.cadenceMs);

        const lines = consoleLogLines();
        expect(lines).toHaveLength(index + 1);
        const line = lines[index];
        if (!line) throw new Error("expected appended log line");

        const shouldError =
          scenario.isError && index >= simulatorContent.errorFromLogIndex;
        expect(line).toHaveTextContent(`[${index + 1}/5] ${logLine}`);
        expect(line).toHaveClass(
          shouldError ? "text-red-400" : "text-emerald-400",
        );
        const prefix = line.querySelector("span");
        expect(prefix).toHaveClass("text-gray-400");
        expect(prefix).toHaveTextContent(`[${index + 1}/5]`);

        expectStepStates(expectedStepStates(scenario, index + 1));
        const stepNode = stepNodes()[index];
        if (!stepNode) throw new Error("expected pipeline node");
        expect(stepNode.dataset.state).toBe(shouldError ? "error" : "active");
        expect(stepNode.className).toMatch(
          shouldError ? /nodeError/ : /nodeActive/,
        );

        // Still loading until the tick after the fifth log line.
        expect(stateText()).toHaveTextContent("LOADING...");
        expect(responseJson().textContent).toBe(
          JSON.stringify(simulatorContent.pendingResponse, null, 2),
        );
        expect(vi.getTimerCount()).toBe(1);
      });

      advance(simulatorContent.cadenceMs);

      const expectedStatus = scenario.isError
        ? "ERROR (RECOVERABLE)"
        : "SUCCESS (SIMULATED)";
      expect(stateText()).toHaveTextContent(expectedStatus);
      expect(stateText()).toHaveAttribute(
        "data-status",
        scenario.isError ? "error" : "success",
      );
      expect(stateText()).toHaveClass(
        scenario.isError ? "text-red-400" : "text-emerald-400",
        "font-semibold",
      );
      expect(stateText()).not.toHaveClass("animate-pulse");
      expect(runtimeText()).toHaveTextContent("1920ms");
      expect(requestJson().textContent).toBe(
        JSON.stringify(scenario.request, null, 2),
      );
      expect(responseJson().textContent).toBe(
        JSON.stringify(scenario.response, null, 2),
      );
      expect(consoleLogLines()).toHaveLength(5);
      expect(consoleLogLines().map((line) => line.textContent)).toEqual(
        scenario.logs.map((text, index) => `[${index + 1}/5] ${text}`),
      );
      expectStepStates(expectedStepStates(scenario, 5));
      expect(vi.getTimerCount()).toBe(0);
      expect(replayButton()).toBeEnabled();
      if (scenario.isError) {
        expect(retryButton()).toBeEnabled();
      } else {
        expect(retryButton()).toBeDisabled();
      }
    });
  },
);

describe("SimulatorPanel interactions", () => {
  it("starts scenarios from the select control and keeps the select synchronized", () => {
    render(<SimulatorPanel />);
    const select = screen.getByRole("combobox", { name: "Scenario:" });

    fireEvent.change(select, { target: { value: "rag" } });

    expect(select).toHaveValue("rag");
    expect(scenarioButton("rag")).toHaveAttribute("aria-pressed", "true");
    expect(stateText()).toHaveTextContent("LOADING...");
    expect(requestJson().textContent).toBe(
      JSON.stringify(scenariosById.rag.request, null, 2),
    );
    expect(responseJson().textContent).toBe(
      JSON.stringify(simulatorContent.pendingResponse, null, 2),
    );
    expect(replayButton()).toBeEnabled();
    expect(retryButton()).toBeDisabled();

    completeRun();
    expect(stateText()).toHaveTextContent("SUCCESS (SIMULATED)");
    expect(runtimeText()).toHaveTextContent("1920ms");
    expect(consoleLogLines()).toHaveLength(5);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("only enables Recover & Retry for the error scenario, shows the reference toast, and reruns MCP", () => {
    render(<SimulatorPanel />);

    expect(retryButton()).toBeDisabled();

    fireEvent.click(scenarioButton("spec"));
    expect(retryButton()).toBeDisabled();
    completeRun();
    expect(retryButton()).toBeDisabled();

    fireEvent.click(scenarioButton("error"));
    expect(retryButton()).toBeEnabled();
    completeRun();

    expect(stateText()).toHaveTextContent("ERROR (RECOVERABLE)");
    expect(retryButton()).toBeEnabled();
    expect(replayButton()).toBeEnabled();

    fireEvent.click(retryButton());

    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast).toHaveBeenCalledWith(simulatorContent.actions.retryToast);
    expect(toast).toHaveBeenCalledWith(
      "Schema patch applied in mock — retrying via MCP Tool Execution.",
    );

    const select = screen.getByRole("combobox", { name: "Scenario:" });
    expect(select).toHaveValue("mcp");
    expect(scenarioButton("mcp")).toHaveAttribute("aria-pressed", "true");
    expect(scenarioButton("error")).toHaveAttribute("aria-pressed", "false");
    expect(stateText()).toHaveTextContent("LOADING...");
    expect(requestJson().textContent).toBe(
      JSON.stringify(scenariosById.mcp.request, null, 2),
    );
    expect(responseJson().textContent).toBe(
      JSON.stringify(simulatorContent.pendingResponse, null, 2),
    );
    expect(consoleLogLines()).toHaveLength(0);
    expectStepStates(["pending", "pending", "pending", "pending", "pending"]);
    expect(retryButton()).toBeDisabled();
    expect(replayButton()).toBeEnabled();

    completeRun();

    expect(stateText()).toHaveTextContent("SUCCESS (SIMULATED)");
    expect(consoleLogLines().map((line) => line.textContent)).toEqual(
      scenariosById.mcp.logs.map((text, index) => `[${index + 1}/5] ${text}`),
    );
    expect(runtimeText()).toHaveTextContent("1920ms");
    expect(retryButton()).toBeDisabled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("replays the last scenario from a clean run without duplicating logs", () => {
    render(<SimulatorPanel />);

    expect(replayButton()).toBeDisabled();

    fireEvent.click(scenarioButton("rag"));
    completeRun();
    expect(stateText()).toHaveTextContent("SUCCESS (SIMULATED)");
    expect(consoleLogLines()).toHaveLength(5);
    expect(runtimeText()).toHaveTextContent("1920ms");

    fireEvent.click(replayButton());

    expect(stateText()).toHaveTextContent("LOADING...");
    expect(requestJson().textContent).toBe(
      JSON.stringify(scenariosById.rag.request, null, 2),
    );
    expect(responseJson().textContent).toBe(
      JSON.stringify(simulatorContent.pendingResponse, null, 2),
    );
    expect(consoleLogLines()).toHaveLength(0);
    expectStepStates(["pending", "pending", "pending", "pending", "pending"]);
    expect(runtimeText()).toHaveTextContent("1920ms");
    expect(replayButton()).toBeEnabled();
    expect(vi.getTimerCount()).toBe(1);

    advance(simulatorContent.cadenceMs);
    expect(consoleLogLines().map((line) => line.textContent)).toEqual([
      `[1/5] ${scenariosById.rag.logs[0]}`,
    ]);
    expectStepStates(["active", "pending", "pending", "pending", "pending"]);

    completeRunFrom(1);
    expect(stateText()).toHaveTextContent("SUCCESS (SIMULATED)");
    expect(consoleLogLines().map((line) => line.textContent)).toEqual(
      scenariosById.rag.logs.map((text, index) => `[${index + 1}/5] ${text}`),
    );
    expect(runtimeText()).toHaveTextContent("1920ms");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("resets to the reference idle state, cancels timers, and disables Replay/Retry", () => {
    render(<SimulatorPanel />);

    fireEvent.click(scenarioButton("error"));
    for (let index = 0; index < 4; index++) {
      advance(simulatorContent.cadenceMs);
    }
    expect(consoleLogLines()).toHaveLength(4);
    expect(vi.getTimerCount()).toBe(1);

    fireEvent.click(screen.getByRole("button", { name: "Reset simulator" }));

    expect(stateText()).toHaveTextContent("IDLE");
    expect(stateText()).toHaveAttribute("data-status", "idle");
    expect(stateText()).toHaveClass("text-emerald-400", "font-semibold");
    expect(stateText()).not.toHaveClass("animate-pulse");
    expect(runtimeText()).toHaveTextContent("0ms");
    expect(consoleLogLines().map((line) => line.textContent)).toEqual([
      ...simulatorContent.resetLogs,
    ]);
    for (const line of consoleLogLines()) {
      expect(line).toHaveClass("text-gray-400");
    }
    expect(requestJson().textContent).toBe(
      JSON.stringify(simulatorContent.initialRequest, null, 2),
    );
    expect(responseJson().textContent).toBe(
      JSON.stringify(simulatorContent.initialResponse, null, 2),
    );
    expectStepStates(["pending", "pending", "pending", "pending", "pending"]);
    for (const node of stepNodes()) {
      expect(node.className).not.toMatch(/nodeActive|nodeError/);
    }
    expect(retryButton()).toBeDisabled();
    expect(replayButton()).toBeDisabled();
    expect(screen.getByRole("combobox", { name: "Scenario:" })).toHaveValue(
      "spec",
    );
    for (const scenario of simulatorScenarios) {
      expect(scenarioButton(scenario.id)).toHaveAttribute(
        "aria-pressed",
        "false",
      );
    }
    expect(vi.getTimerCount()).toBe(0);

    advance(5000);
    expect(stateText()).toHaveTextContent("IDLE");
    expect(consoleLogLines().map((line) => line.textContent)).toEqual([
      ...simulatorContent.resetLogs,
    ]);
    expect(runtimeText()).toHaveTextContent("0ms");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("cancels active runs on rapid scenario switches and Replay restarts without duplicate logs", () => {
    render(<SimulatorPanel />);

    fireEvent.click(scenarioButton("spec"));
    advance(simulatorContent.cadenceMs);
    expect(consoleLogLines().map((line) => line.textContent)).toEqual([
      `[1/5] ${scenariosById.spec.logs[0]}`,
    ]);

    fireEvent.click(scenarioButton("rag"));
    expect(stateText()).toHaveTextContent("LOADING...");
    expect(consoleLogLines()).toHaveLength(0);
    expect(requestJson().textContent).toBe(
      JSON.stringify(scenariosById.rag.request, null, 2),
    );
    expectStepStates(["pending", "pending", "pending", "pending", "pending"]);
    expect(vi.getTimerCount()).toBe(1);

    fireEvent.click(scenarioButton("error"));
    expect(retryButton()).toBeEnabled();
    expect(consoleLogLines()).toHaveLength(0);
    expect(requestJson().textContent).toBe(
      JSON.stringify(scenariosById.error.request, null, 2),
    );
    expect(vi.getTimerCount()).toBe(1);

    advance(simulatorContent.cadenceMs);
    expect(consoleLogLines().map((line) => line.textContent)).toEqual([
      `[1/5] ${scenariosById.error.logs[0]}`,
    ]);

    // Switching away from the error scenario clears its retry availability.
    fireEvent.click(scenarioButton("spec"));
    expect(retryButton()).toBeDisabled();
    expect(stateText()).toHaveTextContent("LOADING...");
    expect(consoleLogLines()).toHaveLength(0);
    expect(responseJson().textContent).toBe(
      JSON.stringify(simulatorContent.pendingResponse, null, 2),
    );
    expectStepStates(["pending", "pending", "pending", "pending", "pending"]);
    expect(vi.getTimerCount()).toBe(1);

    advance(simulatorContent.cadenceMs);
    advance(simulatorContent.cadenceMs);
    expect(consoleLogLines().map((line) => line.textContent)).toEqual([
      `[1/5] ${scenariosById.spec.logs[0]}`,
      `[2/5] ${scenariosById.spec.logs[1]}`,
    ]);

    // Replay mid-run also cancels the previous timer and restarts from log 1.
    fireEvent.click(replayButton());
    expect(consoleLogLines()).toHaveLength(0);
    expectStepStates(["pending", "pending", "pending", "pending", "pending"]);
    expect(stateText()).toHaveTextContent("LOADING...");
    expect(vi.getTimerCount()).toBe(1);

    advance(simulatorContent.cadenceMs);
    expect(consoleLogLines().map((line) => line.textContent)).toEqual([
      `[1/5] ${scenariosById.spec.logs[0]}`,
    ]);

    completeRunFrom(1);

    expect(stateText()).toHaveTextContent("SUCCESS (SIMULATED)");
    expect(consoleLogLines().map((line) => line.textContent)).toEqual(
      scenariosById.spec.logs.map((text, index) => `[${index + 1}/5] ${text}`),
    );
    expectStepStates(["active", "active", "active", "active", "active"]);
    expect(runtimeText()).toHaveTextContent("1920ms");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("pauses while the tab is hidden, excludes hidden time from runtime, and resumes from the same step", () => {
    render(<SimulatorPanel />);
    const panel = document.querySelector<HTMLElement>(
      '[data-simulator-mode="client-side-mock"]',
    );
    if (!panel) throw new Error("expected simulator panel");

    fireEvent.click(scenarioButton("spec"));
    advance(simulatorContent.cadenceMs);
    expect(consoleLogLines()).toHaveLength(1);
    expectStepStates(["active", "pending", "pending", "pending", "pending"]);

    setDocumentHidden(true);
    expect(panel).toHaveAttribute("data-simulator-paused", "true");
    expect(vi.getTimerCount()).toBe(0);

    // Hidden time must not advance logs, steps, status, or final runtime.
    advance(5000);
    expect(consoleLogLines()).toHaveLength(1);
    expect(stateText()).toHaveTextContent("LOADING...");
    expect(runtimeText()).toHaveTextContent("0ms");
    expectStepStates(["active", "pending", "pending", "pending", "pending"]);
    expect(vi.getTimerCount()).toBe(0);

    setDocumentHidden(false);
    expect(panel).toHaveAttribute("data-simulator-paused", "false");
    expect(vi.getTimerCount()).toBe(1);

    advance(simulatorContent.cadenceMs);
    expect(consoleLogLines()).toHaveLength(2);
    expect(consoleLogLines()[1]).toHaveTextContent(
      `[2/5] ${scenariosById.spec.logs[1]}`,
    );
    expectStepStates(["active", "active", "pending", "pending", "pending"]);

    completeRunFrom(2);
    expect(stateText()).toHaveTextContent("SUCCESS (SIMULATED)");
    expect(consoleLogLines()).toHaveLength(5);
    expect(runtimeText()).toHaveTextContent("1920ms");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("pauses while off-screen, excludes off-screen time from runtime, and resumes from the same step", () => {
    render(<SimulatorPanel />);
    const panel = document.querySelector<HTMLElement>(
      '[data-simulator-mode="client-side-mock"]',
    );
    if (!panel) throw new Error("expected simulator panel");

    fireEvent.click(scenarioButton("spec"));
    for (let index = 0; index < 2; index++) {
      advance(simulatorContent.cadenceMs);
    }
    expect(consoleLogLines()).toHaveLength(2);
    expectStepStates(["active", "active", "pending", "pending", "pending"]);

    setInView(false);
    expect(panel).toHaveAttribute("data-simulator-paused", "true");
    expect(vi.getTimerCount()).toBe(0);

    advance(4000);
    expect(consoleLogLines()).toHaveLength(2);
    expect(stateText()).toHaveTextContent("LOADING...");
    expectStepStates(["active", "active", "pending", "pending", "pending"]);
    expect(vi.getTimerCount()).toBe(0);

    setInView(true);
    expect(panel).toHaveAttribute("data-simulator-paused", "false");
    expect(vi.getTimerCount()).toBe(1);

    advance(simulatorContent.cadenceMs);
    expect(consoleLogLines()).toHaveLength(3);
    expect(consoleLogLines()[2]).toHaveTextContent(
      `[3/5] ${scenariosById.spec.logs[2]}`,
    );

    completeRunFrom(3);
    expect(stateText()).toHaveTextContent("SUCCESS (SIMULATED)");
    expect(consoleLogLines()).toHaveLength(5);
    expect(runtimeText()).toHaveTextContent("1920ms");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("cancels every pending timer on unmount and performs no later updates", () => {
    const { unmount } = render(<SimulatorPanel />);

    fireEvent.click(scenarioButton("spec"));
    advance(simulatorContent.cadenceMs);
    expect(vi.getTimerCount()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);

    expect(() => advance(5000)).not.toThrow();
    expect(vi.getTimerCount()).toBe(0);
  });
});
