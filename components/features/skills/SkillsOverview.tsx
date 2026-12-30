import { Icon } from "@/components/shared/Icon";
import { Reveal } from "@/components/shared/Reveal";
import { cn } from "@/lib/utils";
import type { SkillGroup, SkillTierFilter } from "@/types/portfolio";

import { matchesTier, overviewToneClasses, tierPillClasses } from "./skills-helpers";

type SkillsOverviewProps = {
  groups: readonly SkillGroup[];
  tier: SkillTierFilter;
};

/**
 * Skills overview grid from reference.html lines 1148-1237.
 * Filtering never hides or reflows pills; non-matches dim to 25% so the
 * layout stays stable.
 */
export function SkillsOverview({ groups, tier }: SkillsOverviewProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {groups.map((group, index) => (
        <Reveal key={group.id} delay={Math.min((index % 4) * 60, 180)}>
          <div className="glass-card h-full space-y-4 rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl text-lg",
                  overviewToneClasses[group.overviewTone],
                )}
              >
                <Icon name={group.icon} className="size-[18px]" />
              </div>
              <h3 className="text-base font-bold text-white">{group.title}</h3>
            </div>
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              {group.skills.map((skill) => (
                <span
                  key={skill.name}
                  data-tier={skill.tier}
                  className={cn(
                    "rounded border px-2 py-1 transition-opacity duration-200",
                    tierPillClasses[skill.tier],
                    !matchesTier(skill, tier) && "opacity-25",
                  )}
                >
                  {skill.name}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
