import { Eraser, RotateCw, Wrench } from "lucide-react";

import type { SimulatorContent } from "@/types/portfolio";

type SimulatorActionsProps = {
  content: SimulatorContent;
  canRetry: boolean;
  canReplay: boolean;
  onRetry: () => void;
  onReplay: () => void;
  onReset: () => void;
};

/**
 * Recovery, replay, and reset controls (reference.html lines 1058-1068).
 * Recover & Retry is only enabled for the error scenario; Replay is enabled
 * after any run and replays the last scenario; Reset stays available.
 */
export function SimulatorActions({
  content,
  canRetry,
  canReplay,
  onRetry,
  onReplay,
  onReset,
}: SimulatorActionsProps) {
  return (
    <div className="flex flex-wrap gap-2 pt-2">
      <button
        type="button"
        id="retry-btn"
        onClick={onRetry}
        disabled={!canRetry}
        className="flex-1 rounded-xl border border-emerald-500/40 bg-emerald-600/20 py-2.5 text-xs font-semibold text-emerald-300 transition-all hover:bg-emerald-600/30 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Wrench
          className="mr-1 inline size-3 align-[-2px]"
          aria-hidden="true"
        />{" "}
        {content.actions.retry}
      </button>
      <button
        type="button"
        id="replay-btn"
        onClick={onReplay}
        disabled={!canReplay}
        className="glass-card flex-1 rounded-xl py-2.5 text-xs font-semibold text-gray-300 transition-all hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        <RotateCw
          className="mr-1 inline size-3 align-[-2px]"
          aria-hidden="true"
        />{" "}
        {content.actions.replay}
      </button>
      <button
        type="button"
        onClick={onReset}
        aria-label={content.actions.resetLabel}
        className="glass-card rounded-xl px-3.5 py-2.5 text-xs font-semibold text-gray-300 transition-all hover:text-white"
      >
        <Eraser className="size-3" aria-hidden="true" />
      </button>
    </div>
  );
}
