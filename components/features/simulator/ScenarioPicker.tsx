import type { ChangeEvent } from "react";

import { Icon } from "@/components/shared/Icon";
import { cn } from "@/lib/utils";
import type {
  SimulatorContent,
  SimulatorScenario,
  SimulatorScenarioId,
  SimulatorScenarioTone,
} from "@/types/portfolio";

const scenarioToneClasses: Record<
  SimulatorScenarioTone,
  { cardHover: string; iconBox: string; titleHover: string }
> = {
  emerald: {
    cardHover: "hover:border-emerald-500/50",
    iconBox: "bg-emerald-500/10 text-emerald-400",
    titleHover: "group-hover:text-emerald-400",
  },
  indigo: {
    cardHover: "hover:border-indigo-500/50",
    iconBox: "bg-indigo-500/10 text-indigo-400",
    titleHover: "group-hover:text-indigo-400",
  },
  cyan: {
    cardHover: "hover:border-cyan-500/50",
    iconBox: "bg-cyan-500/10 text-cyan-400",
    titleHover: "group-hover:text-cyan-400",
  },
  red: {
    cardHover: "hover:border-red-500/50",
    iconBox: "bg-red-500/10 text-red-400",
    titleHover: "group-hover:text-red-400",
  },
};

type ScenarioPickerProps = {
  scenarios: readonly SimulatorScenario[];
  content: SimulatorContent;
  selectedScenarioId: SimulatorScenarioId;
  activeScenarioId: SimulatorScenarioId | null;
  onSelect: (id: SimulatorScenarioId) => void;
};

/**
 * Scenario selector and four scenario cards (reference.html lines 1031-1056).
 * Both controls start the selected scenario through the same typed handler.
 */
export function ScenarioPicker({
  scenarios,
  content,
  selectedScenarioId,
  activeScenarioId,
  onSelect,
}: ScenarioPickerProps) {
  function handleSelectChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;
    const match = scenarios.find((scenario) => scenario.id === value);
    if (match) onSelect(match.id);
  }

  return (
    <>
      <div className="mb-1 flex items-center justify-between gap-2">
        <label
          htmlFor="scenario-select"
          className="font-mono text-xs tracking-wider text-gray-400 uppercase"
        >
          {content.scenarioLabel}
        </label>
        <select
          id="scenario-select"
          value={selectedScenarioId}
          onChange={handleSelectChange}
          className="rounded-lg border border-gray-700 bg-[#050811] px-2.5 py-1.5 font-mono text-xs text-gray-200 focus:border-indigo-500"
        >
          {scenarios.map((scenario) => (
            <option key={scenario.id} value={scenario.id}>
              {scenario.optionLabel}
            </option>
          ))}
        </select>
      </div>

      {scenarios.map((scenario) => {
        const tone = scenarioToneClasses[scenario.tone];

        return (
          <button
            key={scenario.id}
            type="button"
            onClick={() => onSelect(scenario.id)}
            aria-pressed={activeScenarioId === scenario.id}
            className={cn(
              "group glass-card flex w-full items-center gap-3 rounded-xl p-3.5 text-left transition-all",
              tone.cardHover,
            )}
          >
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs",
                tone.iconBox,
              )}
            >
              <Icon name={scenario.icon} className="size-3.5" />
            </div>
            <div>
              <p
                className={cn(
                  "text-xs font-bold text-white",
                  tone.titleHover,
                )}
              >
                {scenario.title}
              </p>
              <p className="text-[10px] text-gray-400">{scenario.description}</p>
            </div>
          </button>
        );
      })}
    </>
  );
}
