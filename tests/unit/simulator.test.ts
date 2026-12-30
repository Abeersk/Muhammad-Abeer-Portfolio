import { describe, expect, it } from "vitest";

import {
  IDLE_RUNTIME_CLOCK,
  deriveSimulatorLogs,
  formatSimulatorJson,
  getSimulatorStepState,
  isSimulatorErrorLog,
  pauseRuntimeClock,
  readRuntimeClock,
  resumeRuntimeClock,
  startRuntimeClock,
} from "@/components/features/simulator/simulator-helpers";
import { isSectionAvailable, liveNavigation, navigation } from "@/data/navigation";
import { simulatorContent, simulatorScenarios } from "@/data/simulator";

describe("simulator data invariants", () => {
  it("preserves the four reference scenarios, copy, logs, and JSON payloads verbatim", () => {
    expect(
      simulatorScenarios.map((scenario) => ({
        id: scenario.id,
        optionLabel: scenario.optionLabel,
        title: scenario.title,
        description: scenario.description,
        tone: scenario.tone,
        icon: scenario.icon,
        isError: scenario.isError,
        logs: [...scenario.logs],
        request: scenario.request,
        response: scenario.response,
      })),
    ).toEqual([
      {
        id: "spec",
        optionLabel: "1. Spec-Kit Validation",
        title: "1. Spec-Kit Validation",
        description: "Check architecture spec rules",
        tone: "emerald",
        icon: "file-text",
        isError: false,
        logs: [
          "Input received: validate Spec-Kit architecture markdown.",
          "Planner selected MCP tool: spec_validator.check_rules()",
          "Dispatching JSON-RPC 2.0 request over simulated stdio transport...",
          "Tool returned valid schema with 0 blocking issues.",
          "Final synthesis complete.",
        ],
        request: {
          jsonrpc: "2.0",
          id: "req-101",
          method: "tools/call",
          params: {
            name: "spec_validator.check_rules",
            arguments: {
              spec_path: ".spec-kit/architecture.md",
              strict: true,
            },
          },
        },
        response: {
          jsonrpc: "2.0",
          id: "req-101",
          result: {
            valid: true,
            sections_checked: ["constitution", "specify", "plan", "tasks"],
            mode: "simulated",
          },
        },
      },
      {
        id: "mcp",
        optionLabel: "2. MCP Tool Execution",
        title: "2. MCP Tool Execution",
        description: "FastAPI & tool-calling flow",
        tone: "indigo",
        icon: "network",
        isError: false,
        logs: [
          "Input received: inspect service status & route automation task.",
          "Planner selected MCP tool: workflow.dispatch_task()",
          "Sending structured JSON-RPC call to mock FastAPI MCP server...",
          "Received 200 OK payload from tool handler.",
          "Final synthesis complete.",
        ],
        request: {
          jsonrpc: "2.0",
          id: "req-204",
          method: "tools/call",
          params: {
            name: "workflow.dispatch_task",
            arguments: {
              pipeline: "email_triage",
              priority: "normal",
            },
          },
        },
        response: {
          jsonrpc: "2.0",
          id: "req-204",
          result: {
            status: "queued_simulated",
            worker: "mcp-agent-mock",
            next_action: "await_human_review",
          },
        },
      },
      {
        id: "rag",
        optionLabel: "3. Vector RAG Query",
        title: "3. Vector RAG Query",
        description: "Qdrant semantic retrieval",
        tone: "cyan",
        icon: "database",
        isError: false,
        logs: [
          "Input received: query Book-PAI documentation for MCP basics.",
          "Planner selected MCP tool: qdrant.semantic_search()",
          "Executing simulated vector search against mock collection...",
          "Retrieved 3 relevant document chunks.",
          "Synthesizing grounded answer with source references.",
        ],
        request: {
          jsonrpc: "2.0",
          id: "req-309",
          method: "tools/call",
          params: {
            name: "qdrant.semantic_search",
            arguments: {
              collection: "book_pai_docs",
              query: "MCP tool schema",
              top_k: 3,
            },
          },
        },
        response: {
          jsonrpc: "2.0",
          id: "req-309",
          result: {
            matches: [
              { section: "Chapter 4: MCP Architecture", score: 0.91 },
              { section: "Chapter 4.2: JSON-RPC Payloads", score: 0.87 },
            ],
            mode: "simulated",
          },
        },
      },
      {
        id: "error",
        optionLabel: "4. Error Recovery State",
        title: "4. Error Recovery State",
        description: "Simulate invalid tool schema",
        tone: "red",
        icon: "triangle-alert",
        isError: true,
        logs: [
          "Input received: invoke tool with missing required parameter.",
          "Planner attempted MCP tool: db.query_records()",
          "Dispatching JSON-RPC request...",
          "ERROR [-32602]: Invalid params — missing required field 'table'.",
          "Fallback triggered: agent reports validation error safely.",
        ],
        request: {
          jsonrpc: "2.0",
          id: "req-400",
          method: "tools/call",
          params: {
            name: "db.query_records",
            arguments: { limit: 10 },
          },
        },
        response: {
          jsonrpc: "2.0",
          id: "req-400",
          error: {
            code: -32602,
            message:
              "Invalid params: required field 'table' is missing.",
          },
        },
      },
    ]);
  });

  it("preserves simulator content, pipeline steps, labels, and defaults", () => {
    expect(simulatorContent).toMatchObject({
      badgeLabel: "INTERACTIVE_SIMULATION",
      title: "MCP Workflow Lab",
      description:
        "Inspect step-by-step Model Context Protocol (MCP) tool calls, JSON-RPC payloads, and error recovery.",
      noticeBadges: ["Simulation Mode", "Browser-based"],
      simulatedNotice:
        "Explore the MCP workflow through a local simulation. No live MCP server is connected.",
      scenarioLabel: "Scenario:",
      statusLabel: "Status:",
      runtimeLabel: "Simulated Runtime:",
      cadenceMs: 320,
      errorFromLogIndex: 3,
      readyLogs: [
        "// MCP Simulator ready [Mode: Client-Side Mock]",
        "// Choose a scenario on the left to inspect logs and JSON-RPC payloads.",
      ],
      resetLogs: [
        "// MCP Simulator reset [Simulated Execution — Client-Side Mock]",
        "// Select a scenario to run again.",
      ],
      statusText: {
        idle: "IDLE",
        running: "LOADING...",
        success: "SUCCESS (SIMULATED)",
        error: "ERROR (RECOVERABLE)",
      },
      actions: {
        retry: "Recover & Retry",
        retryToast:
          "Schema patch applied in mock — retrying via MCP Tool Execution.",
        replay: "Replay",
        resetLabel: "Reset simulator",
      },
      json: {
        requestLabel: "MCP JSON Request",
        responseLabel: "MCP JSON Response",
      },
      initialRequest: {
        jsonrpc: "2.0",
        method: "tools/call",
        params: { status: "awaiting_scenario" },
      },
      initialResponse: {
        jsonrpc: "2.0",
        result: { status: "idle" },
      },
      pendingResponse: { status: "pending_simulated_response" },
    });

    expect(
      simulatorContent.steps.map(({ step, label, icon, tone }) => ({
        step,
        label,
        icon,
        tone,
      })),
    ).toEqual([
      { step: 1, label: "Input", icon: "message-square", tone: "indigo" },
      { step: 2, label: "Plan", icon: "brain", tone: "purple" },
      { step: 3, label: "Tool Call", icon: "plug", tone: "cyan" },
      { step: 4, label: "JSON Result", icon: "code", tone: "emerald" },
      { step: 5, label: "Response", icon: "check-check", tone: "emerald" },
    ]);
    expect(simulatorContent.steps).toHaveLength(5);
    expect(simulatorContent.readyLogs).not.toEqual(simulatorContent.resetLogs);
    expect(simulatorContent.simulatedNotice).toContain(
      "local simulation",
    );
    expect(simulatorContent.simulatedNotice).toContain(
      "No live MCP server is connected",
    );
  });

  it("groups the MCP Lab nav target under Interactive Labs now that #simulator exists", () => {
    const interactiveLabs = navigation.find(
      (item) => item.label === "Interactive Labs",
    );
    expect(interactiveLabs).toMatchObject({
      href: "#automation-playground",
      emphasis: true,
      available: true,
    });
    const mcpLab = interactiveLabs?.items?.find(
      (item) => item.label === "MCP Lab",
    );
    expect(mcpLab).toMatchObject({
      href: "#simulator",
      description: "Explore agent and tool interactions",
    });
    expect(isSectionAvailable("#simulator")).toBe(true);
    expect(isSectionAvailable("#business-solutions")).toBe(true);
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
    expect(isSectionAvailable("#certifications")).toBe(false);
    expect(isSectionAvailable("#contact")).toBe(true);
  });
});

describe("simulator log and step derivations", () => {
  const scenariosById = Object.fromEntries(
    simulatorScenarios.map((scenario) => [scenario.id, scenario]),
  );
  const spec = scenariosById.spec;
  const error = scenariosById.error;
  if (!spec || !error) throw new Error("expected simulator fixtures");

  it("only marks logs from index 3 onward as errors in the error scenario", () => {
    expect(
      error.logs.map((_, index) =>
        isSimulatorErrorLog(error, index, simulatorContent),
      ),
    ).toEqual([false, false, false, true, true]);
    expect(
      spec.logs.map((_, index) =>
        isSimulatorErrorLog(spec, index, simulatorContent),
      ),
    ).toEqual([false, false, false, false, false]);

    const entries = deriveSimulatorLogs(error, 5, simulatorContent);
    expect(entries).toHaveLength(5);
    expect(entries.map((entry) => entry.step)).toEqual([1, 2, 3, 4, 5]);
    expect(entries.map((entry) => entry.total)).toEqual([5, 5, 5, 5, 5]);
    expect(entries.map((entry) => entry.text)).toEqual(error.logs);
    expect(entries.map((entry) => entry.isError)).toEqual([
      false,
      false,
      false,
      true,
      true,
    ]);
  });

  it("derives only revealed logs and clamps out-of-range counts", () => {
    expect(deriveSimulatorLogs(spec, 0, simulatorContent)).toEqual([]);
    expect(deriveSimulatorLogs(spec, -3, simulatorContent)).toEqual([]);
    expect(deriveSimulatorLogs(spec, 2, simulatorContent)).toEqual([
      {
        index: 0,
        step: 1,
        total: 5,
        text: spec.logs[0],
        isError: false,
      },
      {
        index: 1,
        step: 2,
        total: 5,
        text: spec.logs[1],
        isError: false,
      },
    ]);
    expect(deriveSimulatorLogs(spec, 99, simulatorContent)).toHaveLength(5);
  });

  it("derives pending, active, and error pipeline states", () => {
    expect(
      simulatorContent.steps.map((_, index) =>
        getSimulatorStepState(null, 5, index, simulatorContent),
      ),
    ).toEqual(["pending", "pending", "pending", "pending", "pending"]);

    expect(
      simulatorContent.steps.map((_, index) =>
        getSimulatorStepState(spec, 2, index, simulatorContent),
      ),
    ).toEqual(["active", "active", "pending", "pending", "pending"]);

    expect(
      simulatorContent.steps.map((_, index) =>
        getSimulatorStepState(error, 4, index, simulatorContent),
      ),
    ).toEqual(["active", "active", "active", "error", "pending"]);

    expect(
      simulatorContent.steps.map((_, index) =>
        getSimulatorStepState(error, 5, index, simulatorContent),
      ),
    ).toEqual(["active", "active", "active", "error", "error"]);

    expect(
      simulatorContent.steps.map((_, index) =>
        getSimulatorStepState(spec, 5, index, simulatorContent),
      ),
    ).toEqual(["active", "active", "active", "active", "active"]);
  });

  it("formats JSON payloads with two-space indentation", () => {
    expect(
      formatSimulatorJson(simulatorContent.initialRequest),
    ).toBe(JSON.stringify(simulatorContent.initialRequest, null, 2));
    expect(
      JSON.parse(formatSimulatorJson(simulatorContent.pendingResponse)),
    ).toEqual({ status: "pending_simulated_response" });
  });
});

describe("active runtime clock", () => {
  it("accumulates only active segments and ignores paused time", () => {
    let clock = startRuntimeClock(100);
    expect(clock).toEqual({ elapsedMs: 0, activeSinceMs: 100 });
    expect(readRuntimeClock(clock, 100)).toBe(0);
    expect(readRuntimeClock(clock, 350)).toBe(250);

    clock = pauseRuntimeClock(clock, 350);
    expect(clock).toEqual({ elapsedMs: 250, activeSinceMs: null });
    expect(pauseRuntimeClock(clock, 999)).toBe(clock);
    expect(readRuntimeClock(clock, 5000)).toBe(250);

    clock = resumeRuntimeClock(clock, 5000);
    expect(clock).toEqual({ elapsedMs: 250, activeSinceMs: 5000 });
    expect(resumeRuntimeClock(clock, 6000)).toBe(clock);
    expect(readRuntimeClock(clock, 5400)).toBe(650);

    clock = pauseRuntimeClock(clock, 5400);
    expect(clock.elapsedMs).toBe(650);
    expect(readRuntimeClock(clock, 9000)).toBe(650);
  });

  it("supports starting suspended and clamps negative elapsed time", () => {
    const suspended = startRuntimeClock(1000, false);
    expect(suspended).toEqual({ elapsedMs: 0, activeSinceMs: null });
    expect(readRuntimeClock(suspended, 1500)).toBe(0);

    const resumed = resumeRuntimeClock(suspended, 2000);
    expect(readRuntimeClock(resumed, 2100)).toBe(100);

    const active = startRuntimeClock(500);
    expect(readRuntimeClock(active, 400)).toBe(0);
    expect(pauseRuntimeClock(active, 400).elapsedMs).toBe(0);
    expect(IDLE_RUNTIME_CLOCK).toEqual({ elapsedMs: 0, activeSinceMs: null });
  });
});
