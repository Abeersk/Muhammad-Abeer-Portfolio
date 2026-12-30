"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Archive, Search } from "lucide-react";

import { SectionBadge } from "@/components/layout/SectionBadge";
import { Reveal } from "@/components/shared/Reveal";
import type {
  Project,
  ProjectFilterId,
  ProjectsContent,
} from "@/types/portfolio";

import { ProjectCard } from "./ProjectCard";
import { ProjectDialog } from "./ProjectDialog";
import { ProjectToolbar } from "./ProjectToolbar";
import {
  OPEN_PROJECT_EVENT,
  type OpenProjectEventDetail,
} from "./project-events";
import { filterProjects } from "./projects-helpers";

type ProjectsExplorerProps = {
  projects: readonly Project[];
  content: ProjectsContent;
};

/**
 * Featured Projects explorer (reference.html lines 857-1002).
 * Category + search are combined into one derived list (fixes B6), with an
 * accessible live count and an explicit empty state that resets both filters.
 * The case-study dialog is shared by all cards and previews/buttons share the
 * same typed project data.
 */
export function ProjectsExplorer({
  projects,
  content,
}: ProjectsExplorerProps) {
  const [category, setCategory] = useState<ProjectFilterId>("all");
  const [query, setQuery] = useState("");
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const openProject = useCallback((id: string) => {
    const opener = document.activeElement;
    openerRef.current = opener instanceof HTMLElement ? opener : null;
    setActiveProjectId(id);
  }, []);

  // Opens the shared case-study dialog when another section (e.g. About)
  // links to a specific project.
  useEffect(() => {
    function handleOpenRequest(event: Event) {
      const detail = (event as CustomEvent<OpenProjectEventDetail>).detail;
      const projectId = detail?.projectId;
      if (!projectId) return;
      if (!projects.some((project) => project.id === projectId)) return;
      openProject(projectId);
    }

    window.addEventListener(OPEN_PROJECT_EVENT, handleOpenRequest);
    return () => {
      window.removeEventListener(OPEN_PROJECT_EVENT, handleOpenRequest);
    };
  }, [openProject, projects]);

  const filteredProjects = useMemo(
    () => filterProjects(projects, category, query),
    [category, projects, query],
  );

  const activeProject = useMemo(
    () =>
      activeProjectId
        ? (projects.find((project) => project.id === activeProjectId) ?? null)
        : null,
    [activeProjectId, projects],
  );

  const clearFilters = useCallback(() => {
    setCategory("all");
    setQuery("");
  }, []);

  const handleDialogOpenChange = useCallback((open: boolean) => {
    if (!open) setActiveProjectId(null);
  }, []);

  return (
    <>
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <SectionBadge icon={Archive} className="mb-2">
            {content.badgeLabel}
          </SectionBadge>
          <h2
            id="projects-heading"
            className="text-3xl font-bold text-white sm:text-4xl"
          >
            {content.title}
          </h2>
          <p className="mt-1 text-xs text-gray-400 sm:text-sm">
            {content.description}
          </p>
        </div>

        <ProjectToolbar
          content={content}
          query={query}
          category={category}
          onQueryChange={setQuery}
          onCategoryChange={setCategory}
        />
      </div>

      <p
        id="projects-status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {`${filteredProjects.length} of ${projects.length} projects shown`}
      </p>

      <div
        id="projects-grid"
        className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4"
      >
        {filteredProjects.length === 0 ? (
          <div className="glass-card col-span-full space-y-3 rounded-2xl p-8 text-center">
            <div className="mx-auto flex size-11 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-400">
              <Search className="size-[18px]" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-white">
              {content.emptyTitle}
            </h3>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-gray-400">
              {content.emptyDescription}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="signature-control mx-auto"
            >
              {content.clearFiltersLabel}
            </button>
          </div>
        ) : (
          filteredProjects.map((project, index) => (
            <Reveal
              key={project.id}
              delay={Math.min(index * 60, 180)}
              className="h-full"
            >
              <ProjectCard
                project={project}
                previewLabel={content.conceptualPreviewLabel}
                caseStudyLabel={content.caseStudyLabel}
                onOpen={openProject}
              />
            </Reveal>
          ))
        )}
      </div>

      <ProjectDialog
        project={activeProject}
        content={content}
        onOpenChange={handleDialogOpenChange}
        returnFocusRef={openerRef}
      />
    </>
  );
}
