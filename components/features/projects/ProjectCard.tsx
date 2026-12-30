import { ArrowRight } from "lucide-react";

import { BrandIcon } from "@/components/shared/BrandIcon";
import { Icon } from "@/components/shared/Icon";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/portfolio";

import {
  categoryToneClasses,
  flowToneClasses,
  previewToneClasses,
  progressGradientClasses,
  progressWidthClasses,
  statusToneClasses,
} from "./projects-helpers";
import styles from "./projects.module.css";

type ProjectCardProps = {
  project: Project;
  previewLabel: string;
  caseStudyLabel: string;
  onOpen: (id: string) => void;
};

/**
 * Project card from reference.html lines 882-999. Third-party stock previews
 * are replaced by a local branded conceptual preview (labelled as such);
 * repository links render only when a verified URL exists in the typed data.
 */
export function ProjectCard({
  project,
  previewLabel,
  caseStudyLabel,
  onOpen,
}: ProjectCardProps) {
  return (
    <article className="glass-card group flex h-full flex-col overflow-hidden rounded-2xl">
      <div className="relative h-44 overflow-hidden bg-slate-900">
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 flex items-center justify-center transition-transform duration-500 group-hover:scale-110",
            previewToneClasses[project.previewTone],
          )}
        >
          <div className={styles.previewGrid} />
          <div className="relative flex size-20 items-center justify-center rounded-2xl border border-white/15 bg-slate-950/35 shadow-2xl backdrop-blur-sm">
            <Icon name={project.previewIcon} className="size-9" />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"
        />
        <span
          className={cn(
            "pointer-events-none absolute top-3 left-3 z-20 rounded-full border px-2.5 py-0.5 font-mono text-[10px]",
            statusToneClasses[project.statusTone],
          )}
        >
          {project.status}
        </span>
        <span
          className={cn(
            "pointer-events-none absolute top-3 right-3 z-20 rounded-full border px-2.5 py-0.5 font-mono text-[10px]",
            categoryToneClasses[project.categoryTone],
          )}
        >
          {project.categoryTag}
        </span>
        <span className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-md border border-white/10 bg-slate-950/75 px-2 py-0.5 font-mono text-[9px] tracking-wider text-gray-300 uppercase">
          {previewLabel}
        </span>
        <button
          type="button"
          onClick={() => onOpen(project.id)}
          aria-label={`Open ${project.modalTitle} case study`}
          className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-400"
        />
      </div>

      <div className="px-5 pt-3">
        <div className="mb-1 flex items-center justify-between font-mono text-[9px] text-gray-400">
          <span>{project.flowLabel}</span>
          <span className={flowToneClasses[project.flowTone]}>Conceptual</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500 group-hover:w-full",
              progressWidthClasses[project.progressWidth],
              progressGradientClasses[project.progressGradient],
            )}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 pt-3">
        <h3 className="mb-1.5 text-lg font-bold text-white transition-colors group-hover:text-indigo-400">
          <button
            type="button"
            onClick={() => onOpen(project.id)}
            className="cursor-pointer text-left font-bold text-inherit"
          >
            {project.cardTitle}
          </button>
        </h3>
        <p className="mb-4 flex-1 text-xs text-gray-300">
          {project.description}
        </p>

        <div className="mb-4 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-indigo-300"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-gray-800/80 pt-3">
          <button
            type="button"
            onClick={() => onOpen(project.id)}
            className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
          >
            {caseStudyLabel}
            <ArrowRight className="size-2.5" aria-hidden="true" />
          </button>
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gray-400 hover:text-white"
              aria-label={`${project.cardTitle} GitHub`}
            >
              <BrandIcon name="github" className="size-3.5" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
