"use client";

import { useCallback, useEffect, useState } from "react";

import { useDocumentVisibility } from "@/hooks/use-document-visibility";
import { useInView } from "@/hooks/use-in-view";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";

type ProjectFlowLabels = {
  play: string;
  pause: string;
  resume: string;
  replay: string;
};

type UseProjectFlowOptions = {
  steps: readonly string[];
  notes: readonly string[];
  labels: ProjectFlowLabels;
  /** Reference cadence: one stage every 1300 ms. */
  stepMs?: number;
};

export type ProjectFlowStatus = "playing" | "paused" | "selected" | "completed";

type FlowState = {
  status: ProjectFlowStatus;
  /** Stage currently highlighted (0-based). */
  activeIndex: number;
  /** Stage to show on the next tick; equals steps.length once all are shown. */
  nextIndex: number;
};

type UseProjectFlowResult = {
  visualRef: React.RefObject<HTMLDivElement | null>;
  activeIndex: number;
  status: ProjectFlowStatus;
  note: string;
  buttonLabel: string;
  togglePlayback: () => void;
  selectStage: (index: number) => void;
};

function getButtonLabel(status: ProjectFlowStatus, labels: ProjectFlowLabels) {
  switch (status) {
    case "playing":
      return labels.pause;
    case "paused":
      return labels.resume;
    case "completed":
      return labels.replay;
    default:
      return labels.play;
  }
}

/**
 * Stage playback for the project architecture visualization
 * (reference.html lines 2119-2144, fixing defect B15).
 *
 * - Autoplay advances one stage every `stepMs` (1300 ms) only while the
 *   dialog panel is on-screen and the tab is visible.
 * - Clicking Pause stops at the current stage; Resume continues with the next
 *   stage. Clicking a stage shows it immediately and the next Play continues
 *   from the following stage (never replays the selected one).
 * - After the last stage and one final cadence tick, the control becomes
 *   Replay, which restarts from stage 0.
 * - Under reduced motion there is no autoplay: stage 0 is shown statically and
 *   explicit Play still steps on the timer without CSS motion.
 * - One timeout exists at a time via the effect cleanup, so closing the
 *   dialog, hiding the tab, leaving the viewport, or unmounting never leaks.
 */
export function useProjectFlow({
  steps,
  notes,
  labels,
  stepMs = 1300,
}: UseProjectFlowOptions): UseProjectFlowResult {
  const reducedMotion = usePrefersReducedMotion();
  const hidden = useDocumentVisibility();
  const { ref: visualRef, inView } = useInView<HTMLDivElement>({
    threshold: 0.2,
  });

  const count = steps.length;

  // Dialog content mounts client-side after a click, so the live reduced
  // motion preference is available for the initial state. Reduced motion
  // starts paused on stage 0 instead of autoplaying.
  const [state, setState] = useState<FlowState>(() => ({
    status: reducedMotion ? "selected" : "playing",
    activeIndex: 0,
    nextIndex: count > 0 ? 1 : 0,
  }));

  const advancing = state.status === "playing" && !hidden && inView;

  // Honor a live switch to reduced motion while the dialog is open: pause any
  // running playback so the user can resume manually if they choose.
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (!event.matches) return;
      setState((previous) =>
        previous.status === "playing"
          ? { ...previous, status: "paused" }
          : previous,
      );
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    // Safari < 14 fallback.
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  useEffect(() => {
    if (!advancing || count === 0) return;

    // Effect-driven timer: setting state inside the timeout callback keeps the
    // hook free of synchronous effect updates, and cleanup always clears it.
    const timer = setTimeout(() => {
      setState((previous) => {
        if (previous.status !== "playing") return previous;
        if (previous.nextIndex >= count) {
          return { ...previous, status: "completed" };
        }
        return {
          ...previous,
          activeIndex: previous.nextIndex,
          nextIndex: previous.nextIndex + 1,
        };
      });
    }, stepMs);

    return () => clearTimeout(timer);
  }, [advancing, count, state.nextIndex, stepMs]);

  const togglePlayback = useCallback(() => {
    setState((previous) => {
      if (previous.status === "playing") {
        return { ...previous, status: "paused" };
      }

      if (previous.status === "paused") {
        // The last stage is already shown and only the completion tick was
        // pending; Resuming after pausing there completes immediately.
        if (previous.nextIndex >= count) {
          return { ...previous, status: "completed" };
        }
        return { ...previous, status: "playing" };
      }

      // Selected (including reduced-motion initial state) or completed.
      // Continue from nextIndex, wrapping to stage 0 only when the flow ended.
      if (previous.nextIndex >= count) {
        return {
          status: "playing",
          activeIndex: 0,
          nextIndex: count > 0 ? 1 : 0,
        };
      }

      return { ...previous, status: "playing" };
    });
  }, [count]);

  const selectStage = useCallback(
    (index: number) => {
      if (index < 0 || index >= count) return;
      setState({
        status: "selected",
        activeIndex: index,
        nextIndex: index + 1,
      });
    },
    [count],
  );

  const note =
    state.activeIndex >= 0
      ? (notes[state.activeIndex] ?? steps[state.activeIndex] ?? "")
      : "";

  return {
    visualRef,
    activeIndex: state.activeIndex,
    status: state.status,
    note,
    buttonLabel: getButtonLabel(state.status, labels),
    togglePlayback,
    selectStage,
  };
}
