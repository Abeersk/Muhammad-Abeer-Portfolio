"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { simulatorContent, simulatorScenarios } from "@/data/simulator";
import { useDocumentVisibility } from "@/hooks/use-document-visibility";
import { useInView } from "@/hooks/use-in-view";
import type {
  SimulatorContent,
  SimulatorScenario,
  SimulatorScenarioId,
  SimulatorStatus,
  SimulatorStepState,
} from "@/types/portfolio";

import {
  IDLE_RUNTIME_CLOCK,
  deriveSimulatorLogs,
  formatSimulatorJson,
  getSimulatorStepState,
  pauseRuntimeClock,
  readRuntimeClock,
  resumeRuntimeClock,
  startRuntimeClock,
  type ActiveRuntimeClock,
  type SimulatorLogEntry,
} from "./simulator-helpers";

type TimerId = ReturnType<typeof setTimeout>;

type UseSimulatorOptions = {
  scenarios?: readonly SimulatorScenario[];
  content?: SimulatorContent;
};

type SimulatorState = {
  status: SimulatorStatus;
  /** Scenario displayed/rerun by Replay; `null` only before any run or after Reset. */
  scenarioId: SimulatorScenarioId | null;
  /** Number of scenario logs/stages revealed so far (0–5). */
  revealed: number;
  /** Last completed simulated runtime in ms; preserved until the next completion. */
  runtimeMs: number;
  /** Which idle log pair to show before a run / after Reset. */
  idleLogKind: "ready" | "reset";
  /** Incremented on every start/replay/reset to invalidate stale timeout callbacks. */
  runToken: number;
};

export type SimulatorStatusTone = "emerald" | "amber" | "red";

export type UseSimulatorResult = {
  /** Attach to the simulator panel so off-screen runs suspend. */
  panelRef: React.RefObject<HTMLDivElement | null>;
  status: SimulatorStatus;
  scenarioId: SimulatorScenarioId | null;
  /** Value for the controlled `<select>` (defaults to the first scenario). */
  selectedScenarioId: SimulatorScenarioId;
  activeScenario: SimulatorScenario | null;
  logs: readonly SimulatorLogEntry[];
  idleLogs: readonly string[];
  stepStates: readonly SimulatorStepState[];
  requestJson: string;
  responseJson: string;
  statusText: string;
  statusTone: SimulatorStatusTone;
  runtimeMs: number;
  canRetry: boolean;
  canReplay: boolean;
  /** True while a run is suspended because the tab is hidden or panel off-screen. */
  suspended: boolean;
  paused: boolean;
  runScenario: (id: SimulatorScenarioId) => void;
  replay: () => void;
  retry: () => void;
  reset: () => void;
};

const INITIAL_STATE: SimulatorState = {
  status: "idle",
  scenarioId: null,
  revealed: 0,
  runtimeMs: 0,
  idleLogKind: "ready",
  runToken: 0,
};

function getStatusTone(status: SimulatorStatus): SimulatorStatusTone {
  if (status === "running") return "amber";
  if (status === "error") return "red";
  return "emerald";
}

/**
 * MCP Simulator state machine (reference.html lines 1766-1866, fixing B9/B11).
 *
 * - Uses chained timeouts scheduled against active elapsed time instead of an
 *   uncancellable `setInterval`; a new run/replay/reset cancels the old timer
 *   and bumps a run token so stale callbacks can never append duplicate lines.
 * - Visibility + IntersectionObserver suspend the sequence when the tab is
 *   hidden or the panel is off-screen, then resume from the same step.
 * - Simulated runtime accumulates only active time, so suspended time is
 *   excluded from the final latency.
 * - No timer survives reset or unmount; every render derives logs, pipeline
 *   states, and JSON payloads from typed scenario data.
 */
export function useSimulator({
  scenarios = simulatorScenarios,
  content = simulatorContent,
}: UseSimulatorOptions = {}): UseSimulatorResult {
  const hidden = useDocumentVisibility();
  const { ref: panelRef, inView } = useInView<HTMLDivElement>({
    threshold: 0.12,
  });
  const paused = hidden || !inView;

  const scenarioMap = useMemo(
    () => new Map(scenarios.map((scenario) => [scenario.id, scenario])),
    [scenarios],
  );

  const [state, setState] = useState<SimulatorState>(INITIAL_STATE);
  const stateRef = useRef(state);
  const clockRef = useRef<ActiveRuntimeClock>(IDLE_RUNTIME_CLOCK);
  const timerRef = useRef<TimerId | null>(null);
  const pausedRef = useRef(paused);
  const scheduleNextRef = useRef<() => void>(() => {});

  const apply = useCallback((next: SimulatorState) => {
    if (next === stateRef.current) return;
    stateRef.current = next;
    setState(next);
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleNext = useCallback(() => {
    clearTimer();

    const current = stateRef.current;
    const scenario = current.scenarioId
      ? scenarioMap.get(current.scenarioId)
      : undefined;
    if (current.status !== "running" || !scenario || pausedRef.current) return;

    // Logs/stages reveal at 320 ms intervals; the final 320 ms tick swaps the
    // pending response for the final payload and status.
    const targetElapsed = (current.revealed + 1) * content.cadenceMs;
    const elapsed = readRuntimeClock(clockRef.current, performance.now());
    const delay = Math.max(0, targetElapsed - elapsed);
    const runToken = current.runToken;

    timerRef.current = setTimeout(() => {
      timerRef.current = null;

      const before = stateRef.current;
      if (before.status !== "running" || before.runToken !== runToken) return;

      if (before.revealed >= scenario.logs.length) {
        const finishedAt = performance.now();
        clockRef.current = pauseRuntimeClock(clockRef.current, finishedAt);
        apply({
          ...before,
          status: scenario.isError ? "error" : "success",
          runtimeMs: Math.round(clockRef.current.elapsedMs),
        });
        return;
      }

      apply({ ...before, revealed: before.revealed + 1 });
      // Chain the next timeout directly so cadence never depends on a React
      // commit/render cycle and large timer advances cannot stall the run.
      scheduleNextRef.current();
    }, delay);
  }, [apply, clearTimer, content.cadenceMs, scenarioMap]);

  // Keep the recursive scheduler and paused flag current without putting a
  // timer in an effect cleanup tied to every revealed log.
  useEffect(() => {
    scheduleNextRef.current = scheduleNext;
  }, [scheduleNext]);

  useEffect(() => {
    pausedRef.current = paused;

    const current = stateRef.current;
    if (current.status !== "running") return;

    if (paused) {
      clearTimer();
      clockRef.current = pauseRuntimeClock(clockRef.current, performance.now());
      return;
    }

    clockRef.current = resumeRuntimeClock(clockRef.current, performance.now());
    scheduleNextRef.current();
  }, [
    clearTimer,
    paused,
    scheduleNext,
    state.runToken,
    state.status,
  ]);

  // Unmount cleanup: cancel the pending timeout without touching React state.
  useEffect(
    () => () => {
      clearTimer();
    },
    [clearTimer],
  );

  const runScenario = useCallback(
    (id: SimulatorScenarioId) => {
      const scenario = scenarioMap.get(id);
      if (!scenario) return;

      clearTimer();
      clockRef.current = startRuntimeClock(
        performance.now(),
        !pausedRef.current,
      );

      const previous = stateRef.current;
      apply({
        status: "running",
        scenarioId: scenario.id,
        revealed: 0,
        // Reference keeps the prior latency text while a new run is loading
        // and only updates it on completion (Reset sets it back to 0ms).
        runtimeMs: previous.runtimeMs,
        idleLogKind: previous.idleLogKind,
        runToken: previous.runToken + 1,
      });
    },
    [apply, clearTimer, scenarioMap],
  );

  const replay = useCallback(() => {
    const current = stateRef.current;
    if (!current.scenarioId) return;
    runScenario(current.scenarioId);
  }, [runScenario]);

  const retry = useCallback(() => {
    const current = stateRef.current;
    if (!current.scenarioId) return;
    const scenario = scenarioMap.get(current.scenarioId);
    if (!scenario?.isError) return;
    runScenario("mcp");
  }, [runScenario, scenarioMap]);

  const reset = useCallback(() => {
    clearTimer();
    clockRef.current = IDLE_RUNTIME_CLOCK;

    const previous = stateRef.current;
    apply({
      status: "idle",
      scenarioId: null,
      revealed: 0,
      runtimeMs: 0,
      idleLogKind: "reset",
      runToken: previous.runToken + 1,
    });
  }, [apply, clearTimer]);

  const activeScenario = useMemo(
    () =>
      state.scenarioId ? (scenarioMap.get(state.scenarioId) ?? null) : null,
    [scenarioMap, state.scenarioId],
  );

  const requestPayload =
    state.status === "idle" || !activeScenario
      ? content.initialRequest
      : activeScenario.request;
  const responsePayload =
    state.status === "idle" || !activeScenario
      ? content.initialResponse
      : state.status === "running"
        ? content.pendingResponse
        : activeScenario.response;

  const requestJson = useMemo(
    () => formatSimulatorJson(requestPayload),
    [requestPayload],
  );
  const responseJson = useMemo(
    () => formatSimulatorJson(responsePayload),
    [responsePayload],
  );

  const logs = useMemo(
    () =>
      state.status === "idle" || !activeScenario
        ? []
        : deriveSimulatorLogs(activeScenario, state.revealed, content),
    [activeScenario, content, state.revealed, state.status],
  );

  const stepStates = useMemo(
    () =>
      content.steps.map((_, index) =>
        getSimulatorStepState(
          state.status === "idle" ? null : activeScenario,
          state.revealed,
          index,
          content,
        ),
      ),
    [activeScenario, content, state.revealed, state.status],
  );

  const idleLogs =
    state.idleLogKind === "reset" ? content.resetLogs : content.readyLogs;

  const selectedScenarioId =
    state.scenarioId ?? scenarios[0]?.id ?? ("spec" as const);

  return {
    panelRef,
    status: state.status,
    scenarioId: state.scenarioId,
    selectedScenarioId,
    activeScenario,
    logs,
    idleLogs,
    stepStates,
    requestJson,
    responseJson,
    statusText: content.statusText[state.status],
    statusTone: getStatusTone(state.status),
    runtimeMs: state.runtimeMs,
    canRetry: state.status !== "idle" && activeScenario?.isError === true,
    canReplay: state.scenarioId !== null,
    suspended: state.status === "running" && paused,
    paused,
    runScenario,
    replay,
    retry,
    reset,
  };
}
