import type { SkillsContent, SkillTierFilter } from "@/types/portfolio";
import { cn } from "@/lib/utils";

import { tierFilterBaseClasses } from "./skills-helpers";

type SkillTierFilterProps = {
  content: SkillsContent;
  tier: SkillTierFilter;
  onChange: (tier: SkillTierFilter) => void;
};

/** Familiarity filter pills from reference.html lines 1117-1122. */
export function SkillTierFilter({
  content,
  tier,
  onChange,
}: SkillTierFilterProps) {
  return (
    <div
      className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]"
      role="group"
      aria-label={content.filterGroupLabel}
    >
      {content.tiers.map((option) => {
        const active = tier === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            aria-pressed={active}
            data-tier={option.id}
            className={cn(
              "rounded-full border px-2.5 py-1 transition-all",
              tierFilterBaseClasses[option.id],
              active && "ring-2 ring-indigo-400",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
