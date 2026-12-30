import type {
  SimulatorContent,
  SimulatorJsonObject,
  SimulatorScenario,
  SimulatorStepState,
} from "@/types/portfolio";

/* ---------------------------- Log derivations --------------------------- */

export type SimulatorLogEntry = {
  /** Zero-based log/stage index (0–4). */
  index: number;
  /** One-based step number shown in the `[n/5]` prefix. */
  step: number;
  /** Total number of lines for the scenario (reference: 5). */
  total: number;
  text: string;
  isError: boolean;
};

/**
 * Reference error rule (reference.html line 1850): only the error scenario
 * marks lines from index 3 onward as errors.
 */
export function isSimulatorErrorLog(
  scenario: SimulatorScenario,
  index: number,
  content: SimulatorContent,
): boolean {
  return scenario.isError && index >= content.errorFromLogIndex;
}

/**
 * Derives the currently visible log entries from the scenario definition and
 * the number of revealed lines. Text and ordering come verbatim from data.
 */
export function deriveSimulatorLogs(
  scenario: SimulatorScenario,
  revealedCount: number,
  content: SimulatorContent,
): SimulatorLogEntry[] {
  const total = scenario.logs.length;
  const visible = Math.max(0, Math.min(revealedCount, total));

  return scenario.logs.slice(0, visible).map((text, index) => ({
    index,
    step: index + 1,
    total,
    text,
    isError: isSimulatorErrorLog(scenario, index, content),
  }));
}

/** Presentation state for a pipeline workflow node at a given stage. */
export function getSimulatorStepState(
  scenario: SimulatorScenario | null,
  revealedCount: number,
  stepIndex: number,
  content: SimulatorContent,
): SimulatorStepState {
  if (!scenario || stepIndex < 0 || stepIndex >= revealedCount) {
    return "pending";
  }

  return isSimulatorErrorLog(scenario, stepIndex, content) ? "error" : "active";
}

/** Parses pretty-printed JSON-RPC payloads for accessible assertions/tests. */
export function formatSimulatorJson(payload: SimulatorJsonObject): string {
  return JSON.stringify(payload, null, 2);
}

/* ------------------------- Active-time runtime -------------------------- */

/**
 * Accumulates only active (visible + on-screen) elapsed milliseconds.
 *
 * The clock is immutable: pausing folds the active segment into `elapsedMs`
 * and clears `activeSinceMs`; resuming opens a new active segment. Time spent
 * hidden or off-screen is never added, so background throttling cannot inflate
 * the simulated runtime.
 */
export type ActiveRuntimeClock = {
  elapsedMs: number;
  activeSinceMs: number | null;
};

export const IDLE_RUNTIME_CLOCK: ActiveRuntimeClock = {
  elapsedMs: 0,
  activeSinceMs: null,
};

export function startRuntimeClock(
  nowMs: number,
  active = true,
): ActiveRuntimeClock {
  return {
    elapsedMs: 0,
    activeSinceMs: active ? nowMs : null,
  };
}

export function pauseRuntimeClock(
  clock: ActiveRuntimeClock,
  nowMs: number,
): ActiveRuntimeClock {
  if (clock.activeSinceMs === null) return clock;

  return {
    elapsedMs:
      clock.elapsedMs + Math.max(0, nowMs - clock.activeSinceMs),
    activeSinceMs: null,
  };
}

export function resumeRuntimeClock(
  clock: ActiveRuntimeClock,
  nowMs: number,
): ActiveRuntimeClock {
  if (clock.activeSinceMs !== null) return clock;
  return { ...clock, activeSinceMs: nowMs };
}

export function readRuntimeClock(
  clock: ActiveRuntimeClock,
  nowMs: number,
): number {
  if (clock.activeSinceMs === null) return clock.elapsedMs;
  return clock.elapsedMs + Math.max(0, nowMs - clock.activeSinceMs);
}
