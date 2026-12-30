"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useDocumentVisibility } from "@/hooks/use-document-visibility";
import { useInView } from "@/hooks/use-in-view";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import type { AutomationStatus } from "@/types/automation";

/** Per-step cadence; five steps complete in under five seconds. */
export const AUTOMATION_STEP_MS = 900;

type TimerId = ReturnType<typeof setTimeout>;

type PlaybackState = {
  status: AutomationStatus;
  /** Index of the step currently processing, or the final step once complete. */
  activeIndex: number;
  /** Incremented by every run/replay/reset to invalidate stale callbacks. */
  runToken: number;
};

type UseAutomationPlaybackOptions = {
  stepCount: number;
  /** Run immediately on mount (used by the personalized preview). */
  autoStart?: boolean;
  /** Run once the stage first enters the viewport (standard intro). */
  autoRunOnView?: boolean;
  /** Fired once when an automatic run has been triggered. */
  onAutoRun?: () => void;
};

export type UseAutomationPlaybackResult = {
  stageRef: React.RefObject<HTMLDivElement | null>;
  status: AutomationStatus;
  activeIndex: number;
  progressPercent: number;
  /** True only while processing, in view, visible, and motion is allowed. */
  isAnimating: boolean;
  /** True while the tab is hidden or the stage is off screen. */
  suspended: boolean;
  inView: boolean;
  hidden: boolean;
  reducedMotion: boolean;
  run: () => void;
  replay: () => void;
  reset: () => void;
};

const INITIAL_STATE: PlaybackState = {
  status: "idle",
  activeIndex: -1,
  runToken: 0,
};

/**
 * Timer-driven playback for one automation scenario.
 *
 * Lifecycle guarantees:
 * - the stage is mounted with `key={scenario.key}`, so switching tabs, editing
 *   the personalized scenario, removing it, or unmounting the section cancels
 *   every pending timer through cleanup;
 * - off-screen and hidden-tab states pause the countdown and resume the
 *   remaining step duration (no timers run while off screen or hidden);
 * - `prefers-reduced-motion` skips the animation entirely: runs complete
 *   immediately so results remain accessible without motion;
 * - a monotonically increasing token guards against stale callbacks.
 */
export function useAutomationPlayback({
  stepCount,
  autoStart = false,
  autoRunOnView = false,
  onAutoRun,
}: UseAutomationPlaybackOptions): UseAutomationPlaybackResult {
  const reducedMotion = usePrefersReducedMotion();
  const hidden = useDocumentVisibility();
  // Threshold 0: the stacked mobile layout is much taller than the viewport,
  // so any positive ratio could never be met on small screens.
  const { ref: stageRef, inView } = useInView<HTMLDivElement>({
    threshold: 0,
  });
  const suspended = hidden || !inView;

  const [state, setState] = useState<PlaybackState>(INITIAL_STATE);
  const stateRef = useRef(state);
  const timerRef = useRef<TimerId | null>(null);
  const remainingRef = useRef(AUTOMATION_STEP_MS);
  const timerStartedAtRef = useRef(0);
  const suspendedRef = useRef(suspended);
  const reducedRef = useRef(reducedMotion);
  const autoStartedRef = useRef(false);
  const onAutoRunRef = useRef(onAutoRun);

  useEffect(() => {
    onAutoRunRef.current = onAutoRun;
  }, [onAutoRun]);

  const apply = useCallback((next: PlaybackState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const pauseTimer = useCallback(() => {
    if (timerRef.current === null) return;
    const elapsed = Date.now() - timerStartedAtRef.current;
    remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    clearTimer();
  }, [clearTimer]);

  // The recursive step scheduler is stored in a ref because its own callback
  // schedules the next tick. The ref is refreshed after every commit, before
  // any timer callback can fire.
  const scheduleTimerRef = useRef<(delay: number, token: number) => void>(
    () => {},
  );

  const scheduleTimer = useCallback(
    (delay: number, token: number) => {
      clearTimer();
      if (stepCount <= 0) return;
      remainingRef.current = delay;
      timerStartedAtRef.current = Date.now();

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        const current = stateRef.current;
        if (token !== current.runToken || current.status !== "running") return;

        const nextIndex = current.activeIndex + 1;
        if (nextIndex >= stepCount) {
          remainingRef.current = 0;
          apply({
            status: "complete",
            activeIndex: Math.max(stepCount - 1, 0),
            runToken: token,
          });
          return;
        }

        apply({ status: "running", activeIndex: nextIndex, runToken: token });
        remainingRef.current = AUTOMATION_STEP_MS;
        if (suspendedRef.current) return;
        scheduleTimerRef.current(AUTOMATION_STEP_MS, token);
      }, delay);
    },
    [apply, clearTimer, stepCount],
  );

  useEffect(() => {
    scheduleTimerRef.current = scheduleTimer;
  }, [scheduleTimer]);

  const startRun = useCallback(() => {
    clearTimer();
    const token = stateRef.current.runToken + 1;
    remainingRef.current = AUTOMATION_STEP_MS;

    if (stepCount <= 0) {
      apply({ status: "complete", activeIndex: 0, runToken: token });
      return;
    }

    if (reducedRef.current) {
      apply({
        status: "complete",
        activeIndex: stepCount - 1,
        runToken: token,
      });
      return;
    }

    apply({ status: "running", activeIndex: 0, runToken: token });
    if (!suspendedRef.current) {
      scheduleTimer(AUTOMATION_STEP_MS, token);
    }
  }, [apply, clearTimer, scheduleTimer, stepCount]);

  const run = useCallback(() => {
    startRun();
  }, [startRun]);

  const replay = useCallback(() => {
    startRun();
  }, [startRun]);

  const reset = useCallback(() => {
    clearTimer();
    remainingRef.current = AUTOMATION_STEP_MS;
    apply({
      status: "idle",
      activeIndex: -1,
      runToken: stateRef.current.runToken + 1,
    });
  }, [apply, clearTimer]);

  // Track live reduced-motion changes. If motion is reduced mid-run, settle
  // on the completed result immediately without further animation.
  useEffect(() => {
    reducedRef.current = reducedMotion;
    if (!reducedMotion) return;
    const current = stateRef.current;
    if (current.status !== "running") return;
    clearTimer();
    remainingRef.current = 0;
    apply({
      status: "complete",
      activeIndex: Math.max(stepCount - 1, 0),
      runToken: current.runToken,
    });
  }, [apply, clearTimer, reducedMotion, stepCount]);

  // Suspend/resume when the stage goes off screen or the tab is hidden.
  useEffect(() => {
    suspendedRef.current = suspended;
    const current = stateRef.current;
    if (current.status !== "running") return;
    if (suspended) {
      pauseTimer();
      return;
    }
    const remaining =
      remainingRef.current > 0 ? remainingRef.current : AUTOMATION_STEP_MS;
    scheduleTimer(remaining, current.runToken);
  }, [pauseTimer, scheduleTimer, suspended]);

  // Personalized previews auto-run once on mount. The effect intentionally
  // ignores `inView` changes: if the stage starts off screen, `startRun` still
  // marks it running and the suspension effect above starts the timer as soon
  // as the stage scrolls into view.
  useEffect(() => {
    if (!autoStart) return;
    startRun();
  }, [autoStart, startRun]);

  // Standard scenarios play one subtle introductory run when the stage first
  // enters the viewport. The parent sets `autoRunOnView` to false from
  // `onAutoRun`, so the intro never repeats for later tabs. The cleanup lets
  // React Strict Mode replay the auto-start after its simulated unmount.
  useEffect(() => {
    if (!autoRunOnView || !inView || autoStartedRef.current) return;
    autoStartedRef.current = true;
    onAutoRunRef.current?.();
    startRun();

    return () => {
      autoStartedRef.current = false;
    };
  }, [autoRunOnView, inView, startRun]);

  // Unmount cleanup: invalidate callbacks and cancel pending timers without
  // touching React state.
  useEffect(
    () => () => {
      stateRef.current = {
        ...stateRef.current,
        runToken: stateRef.current.runToken + 1,
      };
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    },
    [],
  );

  const progressPercent =
    state.status === "complete"
      ? 100
      : state.status === "running" && stepCount > 0
        ? Math.round(((state.activeIndex + 1) / stepCount) * 100)
        : 0;

  const isAnimating =
    state.status === "running" && !suspended && !reducedMotion;

  return {
    stageRef,
    status: state.status,
    activeIndex: state.activeIndex,
    progressPercent,
    isAnimating,
    suspended,
    inView,
    hidden,
    reducedMotion,
    run,
    replay,
    reset,
  };
}
