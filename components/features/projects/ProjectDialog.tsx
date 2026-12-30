import { Fragment, type RefObject } from "react";
import { ArrowRight, Check, Globe, X } from "lucide-react";

import { BrandIcon } from "@/components/shared/BrandIcon";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Project, ProjectsContent } from "@/types/portfolio";

import { ProjectVisualization } from "./ProjectVisualization";
import { statusToneClasses } from "./projects-helpers";

type ProjectDialogProps = {
  project: Project | null;
  content: ProjectsContent;
  onOpenChange: (open: boolean) => void;
  /** Element that opened the dialog; focus returns here on close (no DialogTrigger). */
  returnFocusRef: RefObject<HTMLElement | null>;
};

/**
 * Accessible case-study dialog from reference.html lines 1886-1912, rebuilt
 * on shadcn/ui Dialog (Radix) so it traps focus, closes on Escape/backdrop,
 * restores focus to the card trigger, locks background scroll, and always
 * wires Title/Description (reference B7).
 *
 * Visualizations and timers live inside DialogContent, so closing the dialog
 * unmounts them and clears pending flow timers. Repository/demo buttons are
 * real links only when verified URLs exist in typed data; otherwise accurate
 * non-link pending labels are shown (never profile-root or invented URLs).
 */
export function ProjectDialog({
  project,
  content,
  onOpenChange,
  returnFocusRef,
}: ProjectDialogProps) {
  const problemHeading =
    project?.caseStudyHeadings?.problemHeading ?? content.dialog.problemHeading;
  const solutionHeading =
    project?.caseStudyHeadings?.solutionHeading ??
    content.dialog.solutionHeading;
  const architectureHeading =
    project?.caseStudyHeadings?.architectureHeading ??
    content.dialog.architectureHeading;
  const featuresHeading =
    project?.caseStudyHeadings?.featuresHeading ??
    content.dialog.featuresHeading;
  const techHeading =
    project?.caseStudyHeadings?.techHeading ?? content.dialog.techHeading;

  return (
    <Dialog open={project !== null} onOpenChange={onOpenChange}>
      {project ? (
        <DialogContent
          showCloseButton={false}
          onCloseAutoFocus={(event) => {
            const opener = returnFocusRef.current;
            if (opener && opener.isConnected) {
              event.preventDefault();
              opener.focus();
            }
          }}
          overlayClassName="z-50 bg-black/80 backdrop-blur-md duration-300 supports-backdrop-filter:backdrop-blur-md data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
          className="glass-card max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl gap-0 overflow-y-auto rounded-2xl border border-gray-700 bg-[#0d1322]/95 p-6 text-gray-300 ring-0 duration-300 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 sm:max-w-2xl sm:p-8"
        >
          <DialogClose asChild>
            <button
              type="button"
              className="absolute top-5 right-5 rounded-lg p-2 text-lg text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
              aria-label={content.dialog.closeIconLabel}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </DialogClose>

          <div className="mb-2 flex flex-wrap items-center gap-2 pr-12">
            <span className="font-mono text-xs text-indigo-400 uppercase">
              {content.dialog.eyebrow}
            </span>
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 font-mono text-[10px]",
                statusToneClasses[project.statusTone],
              )}
            >
              {project.status}
            </span>
          </div>

          <DialogTitle className="mb-2 pr-12 text-2xl leading-tight font-bold text-white">
            {project.modalTitle}
          </DialogTitle>
          <DialogDescription className="mb-5 text-xs leading-relaxed text-gray-300">
            {project.overview}
          </DialogDescription>

          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-800 bg-slate-900/70 p-4">
              <h3 className="mb-1.5 text-xs font-bold text-white">
                {problemHeading}
              </h3>
              <p className="text-xs leading-relaxed text-gray-300">
                {project.problem}
              </p>
            </div>
            <div className="rounded-xl border border-gray-800 bg-slate-900/70 p-4">
              <h3 className="mb-1.5 text-xs font-bold text-white">
                {solutionHeading}
              </h3>
              <p className="text-xs leading-relaxed text-gray-300">
                {project.solution}
              </p>
            </div>
          </div>

          <h3 className="mb-2 text-xs font-bold text-white">
            {architectureHeading}
          </h3>
          <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-gray-800 bg-[#050811] p-3">
            {project.workflow.map((step, index) => (
              <Fragment key={`${step}-${index}`}>
                <span className="rounded-lg border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-1 font-mono text-[11px] text-indigo-200">
                  {step}
                </span>
                {index < project.workflow.length - 1 ? (
                  <ArrowRight
                    className="size-2.5 text-gray-400"
                    aria-hidden="true"
                  />
                ) : null}
              </Fragment>
            ))}
          </div>

          <ProjectVisualization key={project.id} project={project} content={content} />

          <h3 className="mb-2 text-xs font-bold text-white">
            {featuresHeading}
          </h3>
          <ul className="mb-5 grid grid-cols-1 gap-1.5 text-xs text-gray-300 sm:grid-cols-2">
            {project.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2">
                <Check
                  className="mt-0.5 size-2.5 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          <h3 className="mb-2 text-xs font-bold text-white">
            {techHeading}
          </h3>
          <div className="mb-6 flex flex-wrap gap-1.5">
            {project.tech.map((technology) => (
              <span
                key={technology}
                className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-[11px] text-indigo-300"
              >
                {technology}
              </span>
            ))}
          </div>

          {project.developmentFocus?.length ? (
            <div className="mb-5 rounded-xl border border-gray-800 bg-slate-900/70 p-4">
              <h3 className="mb-1.5 text-xs font-bold text-white">
                {content.dialog.focusHeading}
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed text-gray-300">
                {project.developmentFocus.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 size-1.5 shrink-0 rounded-full bg-cyan-400"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {project.attribution ? (
            <p className="mb-5 text-[11px] leading-relaxed text-gray-400">
              {project.attribution}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3 border-t border-gray-800 pt-4">
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="gradient-btn flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-white"
              >
                <BrandIcon name="github" className="size-3.5" />
                {content.dialog.openRepositoryLabel}
              </a>
            ) : (
              <span
                aria-disabled="true"
                className="glass-card flex cursor-not-allowed items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-gray-400"
              >
                <BrandIcon name="github" className="size-3.5" />
                {content.dialog.repositoryPendingLabel}
              </span>
            )}

            {project.demoUrl ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-emerald-300 hover:text-white"
              >
                <Globe className="size-3.5" aria-hidden="true" />
                {content.dialog.liveDemoLabel}
              </a>
            ) : (
              <span
                aria-disabled="true"
                className="glass-card flex cursor-not-allowed items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-gray-400"
              >
                <Globe className="size-3.5" aria-hidden="true" />
                {content.dialog.demoPendingLabel}
              </span>
            )}

            <DialogClose asChild>
              <button
                type="button"
                className="glass-card ml-auto rounded-xl px-4 py-2.5 text-xs font-medium text-gray-300 hover:text-white"
              >
                {content.dialog.closeButtonLabel}
              </button>
            </DialogClose>
          </div>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}
