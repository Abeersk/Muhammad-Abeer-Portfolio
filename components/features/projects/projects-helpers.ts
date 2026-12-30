import type {
  Project,
  ProjectCategory,
  ProjectCategoryTone,
  ProjectFilterId,
  ProjectFlowTone,
  ProjectPreviewTone,
  ProjectProgressGradient,
  ProjectProgressWidth,
  ProjectStatusTone,
} from "@/types/portfolio";

/**
 * Combined category + search predicate (fixes reference B6 where typing only
 * filtered text visibility and ignored the active category).
 */
export function matchesProjectCategory(
  project: Project,
  category: ProjectFilterId,
): boolean {
  if (category === "all") return true;
  return (project.categories as readonly ProjectCategory[]).includes(category);
}

function buildSearchHaystack(project: Project): string {
  return [
    project.cardTitle,
    project.modalTitle,
    project.status,
    project.categoryTag,
    project.description,
    project.flowLabel,
    ...project.tags,
    ...project.techKeywords,
  ]
    .join(" ")
    .toLowerCase();
}

export function matchesProjectQuery(project: Project, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (normalized.length === 0) return true;
  return buildSearchHaystack(project).includes(normalized);
}

export function filterProjects(
  projects: readonly Project[],
  category: ProjectFilterId,
  query: string,
): Project[] {
  return projects.filter(
    (project) =>
      matchesProjectCategory(project, category) &&
      matchesProjectQuery(project, query),
  );
}

export const statusToneClasses: Record<ProjectStatusTone, string> = {
  emerald: "border-emerald-500/40 bg-emerald-500/20 text-emerald-300",
  amber: "border-amber-500/40 bg-amber-500/20 text-amber-300",
  cyan: "border-cyan-500/40 bg-cyan-500/20 text-cyan-300",
};

export const categoryToneClasses: Record<ProjectCategoryTone, string> = {
  purple: "border-purple-500/30 bg-purple-500/20 text-purple-300",
  blue: "border-blue-500/30 bg-blue-500/20 text-blue-300",
  emerald: "border-emerald-500/30 bg-emerald-500/20 text-emerald-300",
  indigo: "border-indigo-500/30 bg-indigo-500/20 text-indigo-300",
};

export const flowToneClasses: Record<ProjectFlowTone, string> = {
  cyan: "text-cyan-400",
  blue: "text-blue-400",
  emerald: "text-emerald-400",
  indigo: "text-indigo-400",
};

export const progressWidthClasses: Record<ProjectProgressWidth, string> = {
  "4/5": "w-4/5",
  "3/4": "w-3/4",
};

export const progressGradientClasses: Record<ProjectProgressGradient, string> =
  {
    "indigo-cyan-emerald":
      "bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400",
    "blue-indigo": "bg-gradient-to-r from-blue-500 to-indigo-400",
    "emerald-cyan": "bg-gradient-to-r from-emerald-400 to-cyan-400",
    "purple-indigo": "bg-gradient-to-r from-purple-500 to-indigo-400",
  };

/** Local branded conceptual preview gradients (no third-party stock images). */
export const previewToneClasses: Record<ProjectPreviewTone, string> = {
  purple:
    "bg-gradient-to-br from-purple-600/45 via-indigo-600/25 to-[#0b1020] text-purple-200",
  blue: "bg-gradient-to-br from-blue-600/45 via-indigo-600/25 to-[#0b1020] text-blue-200",
  emerald:
    "bg-gradient-to-br from-emerald-600/40 via-cyan-600/20 to-[#0b1020] text-emerald-200",
  cyan: "bg-gradient-to-br from-cyan-600/40 via-indigo-600/25 to-[#0b1020] text-cyan-200",
};
