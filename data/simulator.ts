import type {
  SimulatorContent,
  SimulatorScenario,
} from "@/types/portfolio";

/**
 * MCP Simulator scenarios from reference.html (lines 1766-1791).
 *
 * Every payload and log line is preserved verbatim. Execution is a
 * client-side mock: nothing here contacts an MCP server, FastAPI service,
 * database, or vector store.
 */
export const simulatorScenarios = [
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
        arguments: {
          limit: 10,
        },
      },
    },
    response: {
      jsonrpc: "2.0",
      id: "req-400",
      error: {
        code: -32602,
        message: "Invalid params: required field 'table' is missing.",
      },
    },
  },
] as const satisfies readonly SimulatorScenario[];

/** Copy, pipeline steps, state labels, and JSON defaults from reference.html. */
export const simulatorContent = {
  badgeLabel: "INTERACTIVE_SIMULATION",
  title: "MCP Workflow Lab",
  description:
    "Inspect step-by-step Model Context Protocol (MCP) tool calls, JSON-RPC payloads, and error recovery.",
  noticeBadges: ["Simulation Mode", "Browser-based"],
  simulatedNotice:
    "Explore the MCP workflow through a local simulation. No live MCP server is connected.",
  scenarioLabel: "Scenario:",
  pipelineLabel: "Simulated workflow pipeline",
  steps: [
    {
      step: 1,
      label: "Input",
      icon: "message-square",
      tone: "indigo",
    },
    {
      step: 2,
      label: "Plan",
      icon: "brain",
      tone: "purple",
    },
    {
      step: 3,
      label: "Tool Call",
      icon: "plug",
      tone: "cyan",
    },
    {
      step: 4,
      label: "JSON Result",
      icon: "code",
      tone: "emerald",
    },
    {
      step: 5,
      label: "Response",
      icon: "check-check",
      tone: "emerald",
    },
  ],
  stepPrefix: "STEP",
  stepStateLabels: {
    pending: "Pending",
    active: "Active",
    error: "Error",
  },
  logsLabel: "Simulated execution logs",
  readyLogs: [
    "// MCP Simulator ready [Mode: Client-Side Mock]",
    "// Choose a scenario on the left to inspect logs and JSON-RPC payloads.",
  ],
  resetLogs: [
    "// MCP Simulator reset [Simulated Execution — Client-Side Mock]",
    "// Select a scenario to run again.",
  ],
  statusLabel: "Status:",
  runtimeLabel: "Simulated Runtime:",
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
  pendingResponse: {
    status: "pending_simulated_response",
  },
  cadenceMs: 320,
  errorFromLogIndex: 3,
} as const satisfies SimulatorContent;
