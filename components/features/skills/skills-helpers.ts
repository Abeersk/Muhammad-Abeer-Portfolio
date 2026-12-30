import type {
  Skill,
  SkillGroup,
  SkillsContent,
  SkillTier,
  SkillTierFilter,
} from "@/types/portfolio";

export function matchesTier(skill: Skill, tier: SkillTierFilter): boolean {
  return tier === "all" || skill.tier === tier;
}

export function filterSkillsByTier(
  skills: readonly Skill[],
  tier: SkillTierFilter,
): Skill[] {
  return skills.filter((skill) => matchesTier(skill, tier));
}

export function filterGroupSkills(
  group: SkillGroup,
  tier: SkillTierFilter,
): Skill[] {
  return filterSkillsByTier(group.skills, tier);
}

export function formatSkillCount(
  count: number,
  content: Pick<SkillsContent, "countSingular" | "countPlural">,
): string {
  return `${count} ${count === 1 ? content.countSingular : content.countPlural}`;
}

export function formatInspectorCount(
  count: number,
  tier: SkillTierFilter,
  content: SkillsContent,
): string {
  const base = formatSkillCount(count, content);
  return tier === "all"
    ? base
    : `${base}${content.tierSuffixSeparator}${tier}`;
}

export const overviewToneClasses: Record<SkillGroup["overviewTone"], string> =
  {
    blue: "bg-blue-500/15 text-blue-400",
    emerald: "bg-emerald-500/15 text-emerald-400",
    purple: "bg-purple-500/15 text-purple-400",
    cyan: "bg-cyan-500/15 text-cyan-400",
    pink: "bg-pink-500/15 text-pink-400",
    amber: "bg-amber-500/15 text-amber-400",
  };

export const tierPillClasses: Record<SkillTier, string> = {
  core: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  familiar: "border-blue-500/25 bg-blue-500/10 text-blue-300",
  learning: "border-amber-500/25 bg-amber-500/10 text-amber-300",
};

export const tierFilterBaseClasses: Record<SkillTierFilter, string> = {
  all: "border-indigo-400/50 bg-indigo-600 text-white",
  core: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  familiar: "border-blue-500/30 bg-blue-500/15 text-blue-300",
  learning: "border-amber-500/30 bg-amber-500/15 text-amber-300",
};
