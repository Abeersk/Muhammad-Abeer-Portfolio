"use client";

import { Check } from "lucide-react";

import { automationPlaygroundCopy } from "@/data/automation-playground";
import { cn } from "@/lib/utils";
import type {
  AutomationScenario,
  AutomationStatus,
} from "@/types/automation";

import { PlaygroundIcon } from "./PlaygroundIcon";
import { toneClasses } from "./playground-styles";

type WorkflowTimelineProps = {
  scenario: AutomationScenario;
  status: AutomationStatus;
  activeIndex: number;
};

type StepVisualState = "pending" | "active" | "done";

/**
 * Execution-step rail. States are exposed via `data-step-state` and
 * `aria-current="step"` on the active stage so assistive tech and tests can
 * follow the same progression shown visually.
 */
export function WorkflowTimeline({
  scenario,
  status,
  activeIndex,
}: WorkflowTimelineProps) {
  const copy = automationPlaygroundCopy;
  const accent = toneClasses[scenario.tone];

  function stepState(index: number): StepVisualState {
    if (status === "complete") return "done";
    if (status !== "running") return "pending";
    if (index < activeIndex) return "done";
    if (index === activeIndex) return "active";
    return "pending";
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-mono text-[10px] font-semibold tracking-[0.14em] text-gray-400 uppercase">
          {copy.timelineLabel}
        </h3>
        <span className="font-mono text-[10px] text-gray-400">
          {copy.sampleDataLabel} · {scenario.isPersonalized ? "personalized" : scenario.id}
        </span>
      </div>

      <ol
        aria-label={copy.timelineLabel}
        className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-row"
      >
        {scenario.steps.map((step, index) => {
          const state = stepState(index);
          const isDone = state === "done";
          const isActive = state === "active";
          const stateText =
            state === "done"
              ? "Completed step"
              : state === "active"
                ? "Current step"
                : "Pending step";

          return (
            <li
              key={step.id}
              data-step-state={state}
              aria-current={isActive ? "step" : undefined}
              className={cn(
                "flex min-w-0 items-center gap-2.5 rounded-xl border p-2.5 transition-colors duration-300 lg:flex-1",
                isActive && cn(accent.border, accent.surface),
                isDone && "border-emerald-500/25 bg-emerald-500/[0.05]",
                state === "pending" && "border-white/[0.06] bg-white/[0.015]",
              )}
            >
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-lg border font-mono text-[10px] font-semibold",
                  isDone && "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
                  isActive && cn("border-white/15", accent.iconTile),
                  state === "pending" && "border-white/10 bg-white/[0.03] text-gray-400",
                )}
              >
                {isDone ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : isActive ? (
                  <PlaygroundIcon name={step.icon} className="size-3.5" />
                ) : (
                  String(index + 1).padStart(2, "0")
                )}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    "block truncate text-[11px] font-medium",
                    isActive
                      ? "text-white"
                      : isDone
                        ? "text-gray-200"
                        : "text-gray-400",
                  )}
                  title={step.label}
                >
                  {step.label}
                </span>
                <span className="mt-0.5 block truncate font-mono text-[9px] tracking-wide text-gray-400 uppercase">
                  {copy.stepModeLabels[step.mode]}
                </span>
                <span className="sr-only"> — {stateText}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
