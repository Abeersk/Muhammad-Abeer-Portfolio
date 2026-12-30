import { describe, expect, it } from "vitest";

import { agentCoreData } from "@/data/agent-core";

describe("agent orchestration flowchart data", () => {
  it("defines the 12-node nervous system topology in reference DOM order", () => {
    expect(agentCoreData.nodeOrder).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "I",
      "H",
      "J",
      "L",
      "K",
    ]);
    expect(Object.keys(agentCoreData.nodes).sort()).toEqual(
      [...agentCoreData.nodeOrder].sort(),
    );

    for (const nodeId of agentCoreData.nodeOrder) {
      const node = agentCoreData.nodes[nodeId];
      expect(node.id).toBe(nodeId);
      expect(node.tag).toContain(`NODE ${nodeId}`);
      expect(node.tag).toContain("\u2022");
      expect(node.title.length).toBeGreaterThan(0);
      expect(node.description.length).toBeGreaterThan(20);
      expect(node.ariaLabel.startsWith(`${nodeId}:`)).toBe(true);
    }

    expect(agentCoreData.nodes.C.title).toBe("AI Agent");
    expect(agentCoreData.nodes.C.geometry.kind).toBe("rect");
    expect(agentCoreData.nodes.D.title).toBe("Tool Required?");
    expect(agentCoreData.nodes.D.geometry.kind).toBe("diamond");
    expect(agentCoreData.nodes.D.geometry.kind === "diamond" && agentCoreData.nodes.D.geometry.points).toBe(
      "380,198 436,230 380,262 324,230",
    );
  });

  it("defines the exact primary, branch, and dotted support edges", () => {
    const edges = Object.fromEntries(
      agentCoreData.edges.map((edge) => [
        edge.id,
        [edge.from, edge.to, edge.branch, "dash" in edge ? edge.dash : null],
      ]),
    );

    expect(edges).toEqual({
      ab: ["A", "B", null, null],
      bc: ["B", "C", null, null],
      cd: ["C", "D", null, null],
      de: ["D", "E", "yes", null],
      ef: ["E", "F", "yes", null],
      fg: ["F", "G", "yes", null],
      gi: ["G", "I", "yes", null],
      ih: ["I", "H", "yes", null],
      dh: ["D", "H", "no", null],
      jc: ["J", "C", null, "5 5"],
      lc: ["L", "C", null, "5 5"],
      ki: ["K", "I", null, "4 4"],
    });
    expect(agentCoreData.edges).toHaveLength(12);
  });

  it("keeps the two branch sequences aligned with the reference labels", () => {
    const yes = agentCoreData.branches.yes;
    expect(yes.map((step) => step.node)).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "I",
      "H",
    ]);
    expect(yes.map((step) => step.edge)).toEqual([
      null,
      "ab",
      "bc",
      "cd",
      "de",
      "ef",
      "fg",
      "gi",
      "ih",
    ]);
    expect(yes.map((step) => step.label)).toEqual([
      "User Request",
      "App Layer",
      "AI Agent",
      "Tool? Yes",
      "MCP / APIs",
      "External",
      "Observation",
      "Verify",
      "Response",
    ]);

    const no = agentCoreData.branches.no;
    expect(no.map((step) => step.node)).toEqual(["A", "B", "C", "D", "H"]);
    expect(no.map((step) => step.edge)).toEqual([
      null,
      "ab",
      "bc",
      "cd",
      "dh",
    ]);
    expect(no.map((step) => step.label)).toEqual([
      "User Request",
      "App Layer",
      "AI Agent",
      "Tool? No",
      "Direct Response",
    ]);
  });

  it("preserves ambient support packets and reference timings", () => {
    expect(agentCoreData.ambientPackets).toHaveLength(3);
    expect(
      agentCoreData.ambientPackets.map((packet) => [
        packet.color,
        packet.durationMs,
        "beginDelayMs" in packet ? packet.beginDelayMs : 0,
      ]),
    ).toEqual([
      ["#fcd34d", 3100, 0],
      ["#67e8f9", 3300, 600],
      ["#f472b6", 2600, 400],
    ]);

    expect(agentCoreData.timings).toEqual({
      autoCycleMs: 2200,
      traceStepMs: 680,
      reducedTraceStepMs: 320,
      traceSettleMs: 140,
      packetMs: 620,
      packetCleanupMs: 680,
      edgePulseMs: 850,
      inspectorSwapMs: 100,
      visibilityThreshold: 0.08,
    });
  });

  it("labels the conceptual demonstration truthfully and starts on node C", () => {
    expect(agentCoreData.labels.badge).toBe("Illustrative workflow");
    expect(agentCoreData.labels.hint).toMatch(/Illustrative execution/);
    expect(agentCoreData.labels.hint).toMatch(/no live agents or tools run/i);
    expect(agentCoreData.labels.initialNode).toBe("C");
    expect(agentCoreData.labels.initialStatus).toBe("Auto-Cycle");
    expect(agentCoreData.labels.branchGroupLabel).toBe(
      "Tool Required branch",
    );
    expect(agentCoreData.labels.flowLabels).toEqual({
      yes: "Flow (MCP Path):",
      no: "Flow (Direct Path):",
    });
  });
});
