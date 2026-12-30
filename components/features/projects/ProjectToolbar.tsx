import { Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ProjectFilterId, ProjectsContent } from "@/types/portfolio";

type ProjectToolbarProps = {
  content: ProjectsContent;
  query: string;
  category: ProjectFilterId;
  onQueryChange: (value: string) => void;
  onCategoryChange: (category: ProjectFilterId) => void;
};

/**
 * Search + category filter toolbar from reference.html lines 868-877.
 * Category buttons expose aria-pressed and search always combines with the
 * active category (single derived filter; reference B6 fix).
 */
export function ProjectToolbar({
  content,
  query,
  category,
  onQueryChange,
  onCategoryChange,
}: ProjectToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <label htmlFor="project-search" className="sr-only">
          {content.searchLabel}
        </label>
        <Search
          className="pointer-events-none absolute top-2.5 left-2.5 size-3 text-gray-400"
          aria-hidden="true"
        />
        <input
          type="text"
          id="project-search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={content.searchPlaceholder}
          autoComplete="off"
          aria-controls="projects-grid"
          className="w-44 rounded-xl border border-gray-800 bg-slate-900/90 py-2 pr-8 pl-8 text-xs text-white placeholder:text-gray-400 focus:border-indigo-500 sm:w-56"
        />
        {query.length > 0 ? (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="Clear project search"
            className="absolute top-1.5 right-1.5 rounded-md p-1 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {content.filters.map((filter) => {
        const active = category === filter.id;
        return (
          <button
            key={filter.id}
            type="button"
            data-filter={filter.id}
            aria-pressed={active}
            onClick={() => onCategoryChange(filter.id)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
              active
                ? "bg-indigo-600 text-white"
                : "glass-card text-gray-300 hover:text-white",
            )}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
