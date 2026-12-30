"use client";

import { useEffect, useRef, type MouseEvent, type RefObject } from "react";
import { ArrowDown, ArrowUpRight, Check, Mail, X } from "lucide-react";

import { requestOpenProject } from "@/components/features/projects/project-events";
import { useAutomationOptional } from "@/components/features/playground/automation-context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { profile } from "@/data/profile";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { getEmailHref } from "@/lib/social-links";
import { cn } from "@/lib/utils";

import styles from "./resume.module.css";

type ResumeDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** True only when the owner-supplied PDF actually exists in /public. */
  pdfAvailable: boolean;
  /** Trigger element that opened the dialog; focus returns here on close. */
  returnFocusRef: RefObject<HTMLElement | null>;
};

/**
 * Quick Résumé Summary dialog (reference.html lines 1431-1461) rebuilt on
 * shadcn/ui Dialog (Radix) for focus trap, Escape/backdrop close, scroll lock
 * (Radix RemoveScroll), restored focus, and aria wiring.
 *
 * Layout: the dialog itself stays fixed to ~85dvh on desktop and full-screen
 * on mobile, while only the middle body scrolls inside a thin themed
 * scrollbar; footer actions remain pinned. The body resets to the top each
 * time the dialog opens.
 *
 * Footer actions:
 * - "Discuss a Role" closes the dialog and hands off to the existing Contact
 *   section through the shared bridge (editable, conflict-safe prefill).
 * - "Download Resume" links to the existing PDF in `/public` when available.
 */
export function ResumeDialog({
  open,
  onOpenChange,
  pdfAvailable,
  returnFocusRef,
}: ResumeDialogProps) {
  const emailHref = getEmailHref(profile.email);
  const automation = useAutomationOptional();
  const reducedMotion = usePrefersReducedMotion();
  // "Discuss a Role" hands focus to the Contact heading; skip Radix's normal
  // close-time focus restoration so it does not pull focus back to the trigger.
  const skipReturnFocusRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const projectOpenTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (projectOpenTimerRef.current !== null) {
        window.clearTimeout(projectOpenTimerRef.current);
        projectOpenTimerRef.current = null;
      }
    },
    [],
  );

  useEffect(() => {
    if (!open) return;
    const scrollNode = scrollRef.current;
    if (scrollNode) scrollNode.scrollTop = 0;
  }, [open]);

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) skipReturnFocusRef.current = false;
    onOpenChange(nextOpen);
  }

  function handleDiscussRole() {
    skipReturnFocusRef.current = true;
    handleOpenChange(false);

    if (automation) {
      automation.discussRole();
      return;
    }

    // Standalone fallback (e.g. isolated rendering without the provider).
    const target = document.getElementById("contact");
    target?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
    document
      .getElementById("contact-heading")
      ?.focus({ preventScroll: true });
  }

  function handleProjectSelect(
    event: MouseEvent<HTMLAnchorElement>,
    projectId: string,
  ) {
    // Preserve standard modified-click behaviour (new tab, etc.).
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    skipReturnFocusRef.current = true;
    handleOpenChange(false);
    if (projectOpenTimerRef.current !== null) {
      window.clearTimeout(projectOpenTimerRef.current);
    }
    // Let the résumé dialog finish closing before opening the shared project
    // case-study dialog, so two modals are never stacked.
    projectOpenTimerRef.current = window.setTimeout(
      () => {
        projectOpenTimerRef.current = null;
        requestOpenProject(projectId);
      },
      reducedMotion ? 0 : 320,
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        onCloseAutoFocus={(event) => {
          if (skipReturnFocusRef.current) {
            skipReturnFocusRef.current = false;
            event.preventDefault();
            return;
          }
          const opener = returnFocusRef.current;
          if (opener && opener.isConnected) {
            event.preventDefault();
            opener.focus();
          }
        }}
        overlayClassName="z-50 bg-black/80 backdrop-blur-md duration-300 supports-backdrop-filter:backdrop-blur-md data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
        className={cn(
          "glass-card ring-0 text-gray-300 duration-300 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          styles.content,
        )}
      >
        <DialogClose asChild>
          <button
            type="button"
            className={styles.closeButton}
            aria-label="Close resume preview"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </DialogClose>

        <div
          ref={scrollRef}
          data-resume-scroll
          className={styles.scroll}
        >
          <div className="pr-10">
            <span className="font-mono text-[10px] tracking-wider text-indigo-400 uppercase">
              Quick Résumé Summary
            </span>
            <DialogTitle
              id="resume-modal-title"
              className="mt-1 text-2xl font-bold text-white"
            >
              {profile.name}
            </DialogTitle>
            <DialogDescription className="mt-1 font-mono text-xs text-cyan-400">
              {profile.role} • {profile.location}
            </DialogDescription>
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-200">
              <span
                className="size-1.5 shrink-0 rounded-full bg-emerald-400"
                aria-hidden="true"
              />
              {profile.resume.availability}
            </p>
          </div>

          <div className="mt-5 space-y-4 text-xs text-gray-300">
            <section className="rounded-xl border border-gray-800 bg-slate-900/70 p-4">
              <h3 className="mb-1.5 font-bold text-white">Summary</h3>
              <p className="leading-relaxed">{profile.resume.summary}</p>
            </section>

            <section className="rounded-xl border border-gray-800 bg-slate-900/70 p-4">
              <h3 className="mb-2 font-bold text-white">Core Expertise</h3>
              <ul className="flex flex-wrap gap-1.5">
                {profile.resume.coreExpertise.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-md border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] text-indigo-200"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border border-gray-800 bg-slate-900/70 p-4">
              <h3 className="mb-2 font-bold text-white">Selected Projects</h3>
              <ul className="space-y-2">
                {profile.resume.selectedProjects.map((project) => (
                  <li key={project.projectId}>
                    <a
                      href="#projects"
                      onClick={(event) =>
                        handleProjectSelect(event, project.projectId)
                      }
                      aria-label={`Open ${project.name} case study`}
                      className="group flex items-start justify-between gap-3 rounded-lg border border-gray-800/80 bg-slate-950/45 px-3 py-2.5 transition-colors hover:border-indigo-400/50 hover:bg-indigo-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold text-white transition-colors group-hover:text-indigo-200">
                          {project.name}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-gray-400">
                          {project.description}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="mt-0.5 size-3 shrink-0 text-indigo-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <section className="rounded-xl border border-gray-800 bg-slate-900/70 p-4">
                <h3 className="mb-1.5 font-bold text-white">
                  Education &amp; Training
                </h3>
                <ul className="space-y-1.5">
                  {profile.resume.education.map((entry) => (
                    <li key={`${entry.program}-${entry.institution}`}>
                      <span className="font-semibold text-white">
                        {entry.program}
                      </span>
                      <span className="text-gray-400">
                        {" "}
                        — {entry.institution}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border border-gray-800 bg-slate-900/70 p-4">
                <h3 className="mb-1.5 font-bold text-white">Career Focus</h3>
                <ul className="space-y-1.5">
                  {profile.resume.careerFocus.map((focus) => (
                    <li key={focus} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-2.5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{focus}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[11px] leading-relaxed text-gray-400">
                  {profile.resume.careerFocusNote}
                </p>
              </section>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDiscussRole}
              className="gradient-btn inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white"
            >
              <span>Discuss a Role</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </button>

            {pdfAvailable ? (
              <a
                href={profile.resume.pdfPath}
                download
                className="glass-card inline-flex min-h-10 items-center gap-2 rounded-xl border border-cyan-400/25 px-4 py-2.5 text-xs font-semibold text-cyan-100 transition-colors hover:border-cyan-300/50 hover:text-white"
              >
                <span>Download Resume</span>
                <ArrowDown className="size-3.5" aria-hidden="true" />
              </a>
            ) : null}

            <DialogClose asChild>
              <Button
                type="button"
                variant="ghost"
                className="ml-auto h-auto min-h-10 rounded-xl px-4 py-2.5 text-xs font-semibold text-gray-300 hover:bg-white/10 hover:text-white"
              >
                Close
              </Button>
            </DialogClose>
          </div>

          {!pdfAvailable ? (
            <p className="mt-3 font-mono text-[11px] leading-relaxed text-gray-400">
              Résumé PDF is not attached yet. Expected file:{" "}
              <code className="text-gray-300">
                {`public${profile.resume.pdfPath}`}
              </code>
              .
              {emailHref ? (
                <>
                  {" "}
                  Email{" "}
                  <a
                    href={emailHref}
                    className="text-indigo-300 underline underline-offset-2 hover:text-indigo-200"
                  >
                    <Mail
                      className="mr-1 inline size-3 align-[-2px]"
                      aria-hidden="true"
                    />
                    {profile.email}
                  </a>{" "}
                  to request a copy.
                </>
              ) : (
                " Use the contact section to request a copy."
              )}
            </p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
