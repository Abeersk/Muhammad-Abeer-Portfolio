"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useDocumentVisibility } from "@/hooks/use-document-visibility";
import { useInView } from "@/hooks/use-in-view";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import type {
  AgentBranchId,
  AgentCoreData,
  AgentEdgeId,
  AgentEdgeMeta,
  AgentNodeId,
  AgentNodeMeta,
  AgentTraceStep,
} from "@/types/portfolio";

type TimerId = ReturnType<typeof setTimeout>;

type InspectorCopy = {
  tag: string;
  title: string;
  desc: string;
};

export type AgentTracePacket = {
  id: number;
  path: string;
  color: string;
};

type TraceState = {
  branch: AgentBranchId;
  /** User-requested pause (also enters when reduced motion is active). */
  paused: boolean;
  /** A node was explicitly selected, which stops the automatic cycle. */
  manual: boolean;
  /** The sequential "Trace Data Flow" pass (also used by Replay/branch). */
  tracing: boolean;
  /** Current index in the active branch sequence. */
  stepIndex: number;
  /** Pill currently marked as active, or null between passes/settle. */
  activeStep: number | null;
  /** True after a trace pass finishes and before the next auto step. */
  allDone: boolean;
  selectedNode: AgentNodeId;
  inspector: InspectorCopy;
  inspectorTransitioning: boolean;
  status: string;
  packets: readonly AgentTracePacket[];
  /** Edges currently showing the 850ms dashed pulse (can overlap in trace). */
  pulsingEdges: readonly AgentEdgeId[];
};

type UseAgentTraceResult = {
  containerRef: React.RefObject<HTMLDivElement | null>;
  branch: AgentBranchId;
  sequence: readonly AgentTraceStep[];
  paused: boolean;
  manual: boolean;
  tracing: boolean;
  motionPaused: boolean;
  /** Ambient SMIL packets mount only while visible and motion is allowed. */
  ambientActive: boolean;
  activeStep: number | null;
  allDone: boolean;
  selectedNode: AgentNodeId;
  inspector: InspectorCopy;
  inspectorTransitioning: boolean;
  status: string;
  packets: readonly AgentTracePacket[];
  pulsingEdges: readonly AgentEdgeId[];
  setBranch: (branch: AgentBranchId) => void;
  togglePause: () => void;
  replay: () => void;
  traceFlow: () => void;
  selectNode: (nodeId: AgentNodeId) => void;
  hoverNode: (nodeId: AgentNodeId) => void;
};

function inspectorCopyFromNode(node: AgentNodeMeta): InspectorCopy {
  return { tag: node.tag, title: node.title, desc: node.description };
}

function createInitialState(data: AgentCoreData): TraceState {
  const initialNode = data.nodes[data.labels.initialNode];
  return {
    branch: "yes",
    paused: false,
    manual: false,
    tracing: false,
    stepIndex: 0,
    activeStep: null,
    allDone: false,
    selectedNode: initialNode.id,
    inspector: inspectorCopyFromNode(initialNode),
    inspectorTransitioning: false,
    status: data.labels.initialStatus,
    packets: [],
    pulsingEdges: [],
  };
}

/**
 * State machine for the Interactive Digital Nervous System flowchart.
 *
 * Follows the orchestrator reference (branch sequences, trace cadence, pulse
 * packets, pause/replay controls) while retaining this portfolio's lifecycle
 * guarantees:
 * - every timeout/interval is tracked and cleared;
 * - tab visibility, off-screen state, and live reduced-motion changes pause
 *   or suspend work;
 * - manual Pause persists until Resume/Replay/Trace/branch change;
 * - reduced motion starts paused, emits no packets/SMIL, and runs one 320ms
 *   trace pass only after an explicit user action.
 */
export function useAgentTrace(data: AgentCoreData): UseAgentTraceResult {
  const reducedMotion = usePrefersReducedMotion();
  const hidden = useDocumentVisibility();
  const { ref: containerRef, inView } = useInView<HTMLDivElement>({
    threshold: data.timings.visibilityThreshold,
  });

  const [state, setState] = useState<TraceState>(() => createInitialState(data));
  const stateRef = useRef(state);

  const apply = useCallback((updater: (previous: TraceState) => TraceState) => {
    const next = updater(stateRef.current);
    if (next === stateRef.current) return;
    stateRef.current = next;
    setState(next);
  }, []);

  const autoTimerRef = useRef<TimerId | null>(null);
  const timelineTimersRef = useRef<Set<TimerId>>(new Set());
  const packetTimersRef = useRef<Set<TimerId>>(new Set());
  const inspectorTimerRef = useRef<TimerId | null>(null);
  const inspectorPendingRef = useRef<InspectorCopy | null>(null);
  const traceRunIdRef = useRef(0);
  const packetIdRef = useRef(0);

  const inViewRef = useRef(false);
  const hiddenRef = useRef(hidden);
  const reducedRef = useRef(reducedMotion);

  const clearAuto = useCallback(() => {
    if (autoTimerRef.current !== null) {
      clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const clearTimelineTimers = useCallback(() => {
    timelineTimersRef.current.forEach((timer) => clearTimeout(timer));
    timelineTimersRef.current.clear();
  }, []);

  const clearPacketTimers = useCallback(() => {
    packetTimersRef.current.forEach((timer) => clearTimeout(timer));
    packetTimersRef.current.clear();
  }, []);

  const clearInspectorTimer = useCallback(() => {
    if (inspectorTimerRef.current !== null) {
      clearTimeout(inspectorTimerRef.current);
      inspectorTimerRef.current = null;
    }
  }, []);

  const cancelInspectorSwap = useCallback(
    (flushPending: boolean) => {
      clearInspectorTimer();
      const pending = inspectorPendingRef.current;
      inspectorPendingRef.current = null;
      apply((previous) => {
        if (flushPending && pending) {
          return {
            ...previous,
            inspector: pending,
            inspectorTransitioning: false,
          };
        }
        if (previous.inspectorTransitioning) {
          return { ...previous, inspectorTransitioning: false };
        }
        return previous;
      });
    },
    [apply, clearInspectorTimer],
  );

  const updateInspector = useCallback(
    (node: AgentNodeMeta, customDesc: string | undefined, statusLabel: string) => {
      apply((previous) =>
        previous.status === statusLabel
          ? previous
          : { ...previous, status: statusLabel },
      );

      const nextCopy: InspectorCopy = {
        tag: node.tag,
        title: node.title,
        desc: customDesc ?? node.description,
      };

      if (reducedRef.current) {
        clearInspectorTimer();
        inspectorPendingRef.current = null;
        apply((previous) => ({
          ...previous,
          inspector: nextCopy,
          inspectorTransitioning: false,
        }));
        return;
      }

      clearInspectorTimer();
      inspectorPendingRef.current = nextCopy;
      apply((previous) =>
        previous.inspectorTransitioning
          ? previous
          : { ...previous, inspectorTransitioning: true },
      );

      inspectorTimerRef.current = setTimeout(() => {
        inspectorTimerRef.current = null;
        const pending = inspectorPendingRef.current;
        inspectorPendingRef.current = null;
        if (!pending) return;
        apply((previous) => ({
          ...previous,
          inspector: pending,
          inspectorTransitioning: false,
        }));
      }, data.timings.inspectorSwapMs);
    },
    [apply, clearInspectorTimer, data.timings.inspectorSwapMs],
  );

  const canAuto = useCallback(() => {
    const current = stateRef.current;
    return (
      inViewRef.current &&
      !hiddenRef.current &&
      !reducedRef.current &&
      !current.paused &&
      !current.manual &&
      !current.tracing
    );
  }, []);

  const spawnPacket = useCallback(
    (edgeId: AgentEdgeId) => {
      if (
        reducedRef.current ||
        !inViewRef.current ||
        hiddenRef.current ||
        stateRef.current.paused
      ) {
        return;
      }

      const edge: AgentEdgeMeta | undefined = data.edges.find(
        (item) => item.id === edgeId,
      );
      if (!edge) return;

      const id = ++packetIdRef.current;
      const packet: AgentTracePacket = {
        id,
        path: edge.path,
        color: edge.stroke,
      };

      apply((previous) => ({
        ...previous,
        packets: [...previous.packets, packet],
      }));

      const cleanupTimer = setTimeout(() => {
        packetTimersRef.current.delete(cleanupTimer);
        apply((previous) => {
          if (!previous.packets.some((item) => item.id === id)) return previous;
          return {
            ...previous,
            packets: previous.packets.filter((item) => item.id !== id),
          };
        });
      }, data.timings.packetCleanupMs);
      packetTimersRef.current.add(cleanupTimer);
    },
    [apply, data.edges, data.timings.packetCleanupMs],
  );

  const applyStep = useCallback(
    (rawIndex: number, statusPrefix: string) => {
      const branch = stateRef.current.branch;
      const sequence = data.branches[branch];
      if (sequence.length === 0) return;

      const sequenceIndex =
        ((rawIndex % sequence.length) + sequence.length) % sequence.length;
      const step = sequence[sequenceIndex];
      if (!step) return;

      const node = data.nodes[step.node];
      const isReduced = reducedRef.current;

      const edgeId = step.edge;
      apply((previous) => ({
        ...previous,
        stepIndex: sequenceIndex,
        activeStep: sequenceIndex,
        allDone: false,
        selectedNode: step.node,
        pulsingEdges:
          !edgeId || isReduced
            ? previous.pulsingEdges
            : previous.pulsingEdges.includes(edgeId)
              ? previous.pulsingEdges
              : [...previous.pulsingEdges, edgeId],
      }));

      updateInspector(
        node,
        undefined,
        `${statusPrefix} • ${sequenceIndex + 1}/${sequence.length}`,
      );

      if (!edgeId || isReduced) return;

      spawnPacket(edgeId);
      const pulseTimer = setTimeout(() => {
        timelineTimersRef.current.delete(pulseTimer);
        apply((previous) => {
          if (!previous.pulsingEdges.includes(edgeId)) return previous;
          return {
            ...previous,
            pulsingEdges: previous.pulsingEdges.filter((id) => id !== edgeId),
          };
        });
      }, data.timings.edgePulseMs);
      timelineTimersRef.current.add(pulseTimer);
    },
    [
      apply,
      data.branches,
      data.nodes,
      data.timings.edgePulseMs,
      spawnPacket,
      updateInspector,
    ],
  );

  const startAutoCycle = useCallback(() => {
    clearAuto();
    if (!canAuto()) return;

    const sequence = data.branches[stateRef.current.branch];
    if (sequence.length === 0) return;

    applyStep(stateRef.current.stepIndex, data.labels.autoPrefix);
    autoTimerRef.current = setInterval(() => {
      if (!canAuto()) {
        clearAuto();
        return;
      }
      const currentSequence = data.branches[stateRef.current.branch];
      if (currentSequence.length === 0) return;
      const nextIndex = (stateRef.current.stepIndex + 1) % currentSequence.length;
      applyStep(nextIndex, data.labels.autoPrefix);
    }, data.timings.autoCycleMs);
  }, [
    applyStep,
    canAuto,
    clearAuto,
    data.branches,
    data.labels.autoPrefix,
    data.timings.autoCycleMs,
  ]);

  const startTrace = useCallback(() => {
    clearAuto();
    clearTimelineTimers();
    clearPacketTimers();
    cancelInspectorSwap(false);

    const runId = ++traceRunIdRef.current;

    apply((previous) => ({
      ...previous,
      paused: false,
      manual: false,
      tracing: true,
      activeStep: null,
      allDone: false,
      packets: [],
      pulsingEdges: [],
    }));

    const sequence = data.branches[stateRef.current.branch];
    if (sequence.length === 0) {
      apply((previous) => ({ ...previous, tracing: false }));
      return;
    }

    const stepDelay = reducedRef.current
      ? data.timings.reducedTraceStepMs
      : data.timings.traceStepMs;

    sequence.forEach((_, index) => {
      const timer = setTimeout(() => {
        timelineTimersRef.current.delete(timer);
        if (traceRunIdRef.current !== runId) return;
        if (
          !inViewRef.current ||
          hiddenRef.current ||
          stateRef.current.paused
        ) {
          return;
        }
        applyStep(index, data.labels.tracePrefix);
      }, index * stepDelay);
      timelineTimersRef.current.add(timer);
    });

    const endTimer = setTimeout(() => {
      timelineTimersRef.current.delete(endTimer);
      if (traceRunIdRef.current !== runId) return;
      clearTimelineTimers();
      clearPacketTimers();

      const finishReduced = reducedRef.current;
      apply((previous) => ({
        ...previous,
        tracing: false,
        activeStep: null,
        allDone: true,
        packets: [],
        pulsingEdges: [],
        paused: finishReduced ? true : previous.paused,
        status: finishReduced ? data.labels.pausedStatus : previous.status,
      }));

      if (finishReduced) return;
      if (canAuto()) {
        startAutoCycle();
      }
    }, sequence.length * stepDelay + data.timings.traceSettleMs);
    timelineTimersRef.current.add(endTimer);
  }, [
    apply,
    applyStep,
    cancelInspectorSwap,
    canAuto,
    clearAuto,
    clearPacketTimers,
    clearTimelineTimers,
    data.branches,
    data.labels.pausedStatus,
    data.labels.tracePrefix,
    data.timings.reducedTraceStepMs,
    data.timings.traceSettleMs,
    data.timings.traceStepMs,
    startAutoCycle,
  ]);

  const suspendTransport = useCallback(() => {
    clearAuto();
    clearTimelineTimers();
    clearPacketTimers();
    cancelInspectorSwap(true);
    apply((previous) => {
      if (
        !previous.tracing &&
        previous.packets.length === 0 &&
        previous.pulsingEdges.length === 0
      ) {
        return previous;
      }
      return {
        ...previous,
        tracing: false,
        packets: [],
        pulsingEdges: [],
      };
    });
  }, [apply, cancelInspectorSwap, clearAuto, clearPacketTimers, clearTimelineTimers]);

  const suspendForPause = useCallback(() => {
    clearAuto();
    clearTimelineTimers();
    clearPacketTimers();
    cancelInspectorSwap(true);
    apply((previous) => {
      if (
        previous.paused &&
        !previous.tracing &&
        previous.packets.length === 0 &&
        previous.pulsingEdges.length === 0 &&
        previous.status === data.labels.pausedStatus
      ) {
        return previous;
      }
      return {
        ...previous,
        paused: true,
        tracing: false,
        packets: [],
        pulsingEdges: [],
        status: data.labels.pausedStatus,
      };
    });
  }, [
    apply,
    cancelInspectorSwap,
    clearAuto,
    clearPacketTimers,
    clearTimelineTimers,
    data.labels.pausedStatus,
  ]);

  const restartWithTrace = useCallback(() => {
    clearAuto();
    clearTimelineTimers();
    clearPacketTimers();
    cancelInspectorSwap(false);
    apply((previous) => ({
      ...previous,
      paused: false,
      manual: false,
      stepIndex: 0,
      activeStep: null,
      allDone: false,
      tracing: false,
      packets: [],
      pulsingEdges: [],
    }));
    startTrace();
  }, [
    apply,
    cancelInspectorSwap,
    clearAuto,
    clearPacketTimers,
    clearTimelineTimers,
    startTrace,
  ]);

  const replay = restartWithTrace;
  const traceFlow = restartWithTrace;

  const setBranch = useCallback(
    (nextBranch: AgentBranchId) => {
      const branch: AgentBranchId = nextBranch === "no" ? "no" : "yes";
      clearAuto();
      clearTimelineTimers();
      clearPacketTimers();
      cancelInspectorSwap(false);
      apply((previous) => ({
        ...previous,
        branch,
        paused: false,
        manual: false,
        stepIndex: 0,
        activeStep: null,
        allDone: false,
        tracing: false,
        packets: [],
        pulsingEdges: [],
      }));
      startTrace();
    },
    [
      apply,
      cancelInspectorSwap,
      clearAuto,
      clearPacketTimers,
      clearTimelineTimers,
      startTrace,
    ],
  );

  const pause = suspendForPause;

  const resume = useCallback(() => {
    const current = stateRef.current;
    if (!current.paused && !current.manual) return;

    if (reducedRef.current) {
      // Reduced motion: one explicit trace pass at 320ms, then pause again.
      startTrace();
      return;
    }

    clearAuto();
    clearTimelineTimers();
    clearPacketTimers();
    cancelInspectorSwap(true);
    apply((previous) => ({
      ...previous,
      paused: false,
      manual: false,
      tracing: false,
      packets: [],
      pulsingEdges: [],
    }));

    if (inViewRef.current && !hiddenRef.current) {
      startAutoCycle();
    }
  }, [
    apply,
    cancelInspectorSwap,
    clearAuto,
    clearPacketTimers,
    clearTimelineTimers,
    startAutoCycle,
    startTrace,
  ]);

  const togglePause = useCallback(() => {
    if (stateRef.current.paused) {
      resume();
    } else {
      pause();
    }
  }, [pause, resume]);

  const selectNode = useCallback(
    (nodeId: AgentNodeId) => {
      clearAuto();
      clearTimelineTimers();
      clearPacketTimers();
      cancelInspectorSwap(false);
      apply((previous) => ({
        ...previous,
        manual: true,
        tracing: false,
        selectedNode: nodeId,
        packets: [],
        pulsingEdges: [],
      }));
      updateInspector(data.nodes[nodeId], undefined, data.labels.manualStatus);
    },
    [
      apply,
      cancelInspectorSwap,
      clearAuto,
      clearPacketTimers,
      clearTimelineTimers,
      data.labels.manualStatus,
      data.nodes,
      updateInspector,
    ],
  );

  const hoverNode = useCallback(
    (nodeId: AgentNodeId) => {
      if (!stateRef.current.manual) return;
      apply((previous) =>
        previous.selectedNode === nodeId
          ? previous
          : { ...previous, selectedNode: nodeId },
      );
      updateInspector(data.nodes[nodeId], undefined, data.labels.inspectStatus);
    },
    [apply, data.labels.inspectStatus, data.nodes, updateInspector],
  );

  // Live reduced-motion changes: pause immediately, cancel pending work, and
  // settle any in-flight inspector swap. Restoring motion does not auto-resume.
  useEffect(() => {
    reducedRef.current = reducedMotion;
    if (!reducedMotion) return;
    suspendForPause();
  }, [reducedMotion, suspendForPause]);

  // Auto-start when the card becomes visible; suspend when it scrolls away.
  useEffect(() => {
    inViewRef.current = inView;
    if (!inView) {
      suspendTransport();
      return;
    }
    if (canAuto()) {
      startAutoCycle();
    }
  }, [canAuto, inView, startAutoCycle, suspendTransport]);

  // Pause while the tab is hidden and resume from the current step on return.
  useEffect(() => {
    hiddenRef.current = hidden;
    if (hidden) {
      suspendTransport();
      return;
    }
    if (inViewRef.current && canAuto()) {
      startAutoCycle();
    }
  }, [canAuto, hidden, startAutoCycle, suspendTransport]);

  // Unmount cleanup: cancel every pending timer without touching React state.
  useEffect(
    () => () => {
      traceRunIdRef.current += 1;
      if (autoTimerRef.current !== null) {
        clearInterval(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      timelineTimersRef.current.forEach((timer) => clearTimeout(timer));
      timelineTimersRef.current.clear();
      packetTimersRef.current.forEach((timer) => clearTimeout(timer));
      packetTimersRef.current.clear();
      if (inspectorTimerRef.current !== null) {
        clearTimeout(inspectorTimerRef.current);
        inspectorTimerRef.current = null;
      }
      inspectorPendingRef.current = null;
    },
    [],
  );

  return {
    containerRef,
    branch: state.branch,
    sequence: data.branches[state.branch],
    paused: state.paused,
    manual: state.manual,
    tracing: state.tracing,
    motionPaused: !inView || hidden || state.paused,
    ambientActive: inView && !hidden && !state.paused && !reducedMotion,
    activeStep: state.activeStep,
    allDone: state.allDone,
    selectedNode: state.selectedNode,
    inspector: state.inspector,
    inspectorTransitioning: state.inspectorTransitioning,
    status: state.status,
    packets: state.packets,
    pulsingEdges: state.pulsingEdges,
    setBranch,
    togglePause,
    replay,
    traceFlow,
    selectNode,
    hoverNode,
  };
}
