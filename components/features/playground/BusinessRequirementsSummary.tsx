"use client";

import { Pencil, Sparkles, Trash2 } from "lucide-react";

import { businessExplorerCopy } from "@/data/business-solutions";
import { cn } from "@/lib/utils";

import { useAutomationOptional } from "./automation-context";

/**
 * Highlighted summary card shown above the existing Contact form after the
 * visitor chooses "Discuss My Business". It renders only when requirements
 * have been transferred from the playground; direct visits to Contact keep
 * the original section unchanged.
 */
export function BusinessRequirementsSummary() {
  const automation = useAutomationOptional();
  const attachment = automation?.contactAttachment ?? null;
  if (!automation || !attachment) return null;

  const copy = businessExplorerCopy;
  const { summary } = attachment;

  return (
    <section
      aria-labelledby="business-requirements-summary-heading"
      data-testid="business-requirements-summary"
      className="mb-5 rounded-2xl border border-indigo-400/35 bg-indigo-500/[0.08] p-4 shadow-[0_0_40px_-24px_rgba(99,102,241,0.85)]"
    >
      <div className="flex items-start justify-between gap-3">
        <h3
          id="business-requirements-summary-heading"
          className="font-mono text-[10px] font-semibold tracking-[0.16em] text-indigo-200 uppercase"
        >
          {copy.summaryEyebrow}
        </h3>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-200">
          <Sparkles className="size-3.5" aria-hidden="true" />
        </span>
      </div>

      <dl className="mt-3 space-y-2 text-[11px] leading-relaxed">
        <div className="grid gap-0.5 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-2">
          <dt className="font-mono text-[10px] tracking-wide text-gray-400 uppercase">
            {copy.summaryIndustryLabel}
          </dt>
          <dd className="break-words text-gray-100">{summary.industry}</dd>
        </div>

        {summary.businessName ? (
          <div className="grid gap-0.5 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-2">
            <dt className="font-mono text-[10px] tracking-wide text-gray-400 uppercase">
              {copy.summaryBusinessLabel}
            </dt>
            <dd className="break-words text-gray-100">
              {summary.businessName}
            </dd>
          </div>
        ) : null}

        <div className="grid gap-0.5 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-2">
          <dt className="font-mono text-[10px] tracking-wide text-gray-400 uppercase">
            {copy.summaryChallengesLabel}
          </dt>
          <dd className="break-words text-gray-100">
            {summary.challenges.join(", ")}
          </dd>
        </div>

        <div className="grid gap-0.5 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-2">
          <dt className="font-mono text-[10px] tracking-wide text-gray-400 uppercase">
            {copy.summarySolutionLabel}
          </dt>
          <dd className="break-words font-medium text-indigo-100">
            {summary.suggestedSolution}
          </dd>
        </div>

        <div className="grid gap-0.5 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-2">
          <dt className="font-mono text-[10px] tracking-wide text-gray-400 uppercase">
            {copy.summaryWorkflowLabel}
          </dt>
          <dd className="break-words text-gray-100">
            {summary.proposedWorkflow}
          </dd>
        </div>
      </dl>

      <div className="mt-3.5 flex flex-wrap gap-2 border-t border-white/[0.07] pt-3">
        <button
          type="button"
          onClick={automation.openExplorer}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-gray-200 transition-colors hover:border-indigo-400/50 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400",
          )}
        >
          <Pencil className="size-3" aria-hidden="true" />
          <span>{copy.summaryEditLabel}</span>
        </button>
        <button
          type="button"
          onClick={automation.removeContactAttachment}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-gray-300 transition-colors hover:border-red-400/50 hover:text-red-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400"
        >
          <Trash2 className="size-3" aria-hidden="true" />
          <span>{copy.summaryRemoveLabel}</span>
        </button>
      </div>
    </section>
  );
}
