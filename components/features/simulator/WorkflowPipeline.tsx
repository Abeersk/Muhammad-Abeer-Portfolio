import { Icon } from "@/components/shared/Icon";
import { cn } from "@/lib/utils";
import type {
  SimulatorContent,
  SimulatorStepState,
  SimulatorStepTone,
} from "@/types/portfolio";

import styles from "./simulator.module.css";

const stepToneClasses: Record<SimulatorStepTone, string> = {
  indigo: "text-indigo-400",
  purple: "text-purple-400",
  cyan: "text-cyan-400",
  emerald: "text-emerald-400",
};

type WorkflowPipelineProps = {
  content: SimulatorContent;
  stepStates: readonly SimulatorStepState[];
};

/**
 * Five-stage simulated MCP workflow pipeline (reference.html lines 1021-1027).
 * Stages are non-interactive indicators; each exposes its presentation state
 * via `data-state` and a screen-reader-only state label.
 */
export function WorkflowPipeline({
  content,
  stepStates,
}: WorkflowPipelineProps) {
  const lastIndex = content.steps.length - 1;

  return (
    <ol
      id="workflow-nodes"
      role="list"
      aria-label={content.pipelineLabel}
      className="grid grid-cols-2 gap-3 sm:grid-cols-5"
    >
      {content.steps.map((step, index) => {
        const state = stepStates[index] ?? "pending";

        return (
          <li
            key={step.step}
            data-step={index}
            data-state={state}
            className={cn(
              "wf-node glass-card rounded-xl p-3 text-center",
              index === lastIndex && "col-span-2 sm:col-span-1",
              styles.node,
              state === "active" && styles.nodeActive,
              state === "error" && styles.nodeError,
            )}
          >
            <p className="font-mono text-[10px] text-gray-400">
              {content.stepPrefix} {step.step}
            </p>
            <p className="mt-0.5 text-xs font-bold text-white">
              <Icon
                name={step.icon}
                className={cn(
                  "mr-1 inline size-3 align-[-2px]",
                  stepToneClasses[step.tone],
                )}
              />
              {step.label}
            </p>
            <span className="sr-only">
              {" — "}
              {content.stepStateLabels[state]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
