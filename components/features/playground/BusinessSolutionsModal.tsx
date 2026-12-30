"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Info,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  businessExplorerCopy,
  industries,
  industryById,
} from "@/data/business-solutions";
import {
  BUSINESS_LIMITS,
  buildBusinessRecommendation,
  buildBusinessRequirements,
  emptyBusinessDraft,
  getContextualChallenges,
  getSolutionCategoryLabel,
  isPrimaryChallengeForIndustry,
  validateBusinessStepOne,
  validateBusinessStepTwo,
  type RequirementFieldErrors,
} from "@/lib/business-recommendations";
import { cn } from "@/lib/utils";
import type {
  AutomationIconKey,
  BusinessRequirements,
  BusinessRequirementsDraft,
  ChallengeId,
  IndustryId,
  RecommendedSolution,
} from "@/types/automation";

import { useAutomation } from "./automation-context";
import { PlaygroundIcon } from "./PlaygroundIcon";
import {
  primaryButtonClasses,
  secondaryButtonClasses,
  toneClasses,
} from "./playground-styles";

type ExplorerStep = 1 | 2 | 3;

const FIELD_INPUT_CLASSES =
  "w-full rounded-xl border border-gray-800 bg-slate-900/90 px-3.5 py-2.5 text-xs text-white placeholder:text-gray-400 transition-colors focus:border-indigo-500 aria-invalid:border-red-500/60";
const FIELD_LABEL_CLASSES = "mb-1 block text-xs font-medium text-gray-200";
const FIELD_ERROR_CLASSES = "mt-1 text-[11px] leading-relaxed text-red-300";

function clearFieldErrors(
  previous: RequirementFieldErrors,
  keys: readonly (keyof RequirementFieldErrors)[],
): RequirementFieldErrors {
  const next = { ...previous };
  for (const key of keys) delete next[key];
  return next;
}

function StepIndicator({ step }: { step: ExplorerStep }) {
  const copy = businessExplorerCopy;
  return (
    <ol
      aria-label={copy.stepIndicatorLabel}
      className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-2"
    >
      {copy.stepNames.map((name, index) => {
        const number = (index + 1) as ExplorerStep;
        const isCurrent = step === number;
        const isComplete = step > number;
        return (
          <li
            key={name}
            aria-current={isCurrent ? "step" : undefined}
            className="flex min-w-0 flex-1 items-center gap-2"
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-semibold transition-colors",
                isCurrent &&
                  "border-indigo-400/70 bg-indigo-500/20 text-white",
                isComplete &&
                  "border-emerald-400/50 bg-emerald-500/15 text-emerald-200",
                !isCurrent &&
                  !isComplete &&
                  "border-white/10 bg-white/[0.02] text-gray-400",
              )}
            >
              {isComplete ? <Check className="size-3" /> : number}
            </span>
            <span
              className={cn(
                "truncate text-[11px] font-medium",
                isCurrent
                  ? "text-white"
                  : isComplete
                    ? "text-indigo-200"
                    : "text-gray-400",
              )}
            >
              {name}
            </span>
            {index < copy.stepNames.length - 1 ? (
              <span
                aria-hidden="true"
                className="hidden h-px min-w-3 flex-1 bg-white/10 sm:block"
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

function InfoBlock({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1 font-mono text-[9px] font-semibold tracking-[0.12em] text-gray-400 uppercase">
        {label}
      </p>
      <div className="text-[11px] leading-relaxed text-gray-300">{children}</div>
    </div>
  );
}

function IconList({
  items,
  icon,
  iconClassName,
}: {
  items: readonly string[];
  icon: AutomationIconKey;
  iconClassName: string;
}) {
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-1.5">
          <PlaygroundIcon
            name={icon}
            className={cn("mt-0.5 size-3 shrink-0", iconClassName)}
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function SolutionCard({
  solution,
  primary,
}: {
  solution: RecommendedSolution;
  primary: boolean;
}) {
  const copy = businessExplorerCopy;
  return (
    <article
      className={cn(
        "rounded-2xl border p-4",
        primary
          ? "border-indigo-400/40 bg-indigo-500/[0.06]"
          : "border-white/[0.07] bg-white/[0.02]",
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-lg",
              primary
                ? "bg-indigo-500/15 text-indigo-200"
                : "bg-white/[0.05] text-gray-300",
            )}
          >
            <PlaygroundIcon name={solution.icon} className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[9px] tracking-[0.14em] text-indigo-300 uppercase">
              {solution.fitLabel}
            </p>
            <h4 className="text-sm leading-snug font-bold text-white">
              {solution.title}
            </h4>
          </div>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[9px] tracking-wide text-gray-300 uppercase">
          {getSolutionCategoryLabel(solution.category)}
        </span>
      </header>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <InfoBlock label={copy.solutionProblemLabel}>
          <p>{solution.problem}</p>
        </InfoBlock>
        <InfoBlock label={copy.solutionHowLabel}>
          <p>{solution.howItWorks}</p>
        </InfoBlock>
        <InfoBlock label={copy.solutionAutomatedLabel}>
          <IconList
            items={solution.automated}
            icon="circle-check"
            iconClassName="text-cyan-300"
          />
        </InfoBlock>
        <InfoBlock label={copy.solutionApprovalLabel}>
          <IconList
            items={solution.humanApproval}
            icon="shield-check"
            iconClassName="text-amber-300"
          />
        </InfoBlock>
        <InfoBlock label={copy.solutionBenefitsLabel}>
          <IconList
            items={solution.benefits}
            icon="circle-check"
            iconClassName="text-emerald-300"
          />
        </InfoBlock>
        <InfoBlock label={copy.solutionTechLabel}>
          <ul className="flex flex-wrap gap-1.5">
            {solution.technologies.map((technology) => (
              <li
                key={technology}
                className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-indigo-300"
              >
                {technology}
              </li>
            ))}
          </ul>
        </InfoBlock>
      </div>
    </article>
  );
}

/**
 * Business Solutions Explorer modal. Three steps collect a business context
 * and challenges, then show deterministic local recommendations (or an honest
 * discovery-first workflow for unique/custom problems). Reuses the project
 * dialog design language (dimmed blurred backdrop, glass surface, zoom/fade)
 * and Radix focus trap / Escape / focus-return behavior.
 */
type BusinessSolutionsModalProps = {
  /** Opener element captured by the provider; Radix has no trigger to restore to. */
  returnFocusRef?: RefObject<HTMLElement | null>;
};

export function BusinessSolutionsModal({
  returnFocusRef,
}: BusinessSolutionsModalProps = {}) {
  const {
    explorerOpen,
    explorerSession,
    explorerInitialDraft,
    closeExplorer,
    applyRequirements,
  } = useAutomation();

  return (
    <Dialog
      open={explorerOpen}
      onOpenChange={(open) => {
        if (!open) closeExplorer();
      }}
    >
      <DialogContent
        showCloseButton={false}
        onCloseAutoFocus={(event) => {
          const opener = returnFocusRef?.current;
          if (opener && opener.isConnected) {
            event.preventDefault();
            opener.focus({ preventScroll: true });
          }
        }}
        overlayClassName="z-50 bg-black/80 backdrop-blur-md duration-300 supports-backdrop-filter:backdrop-blur-md data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
        className="glass-card max-h-[92dvh] w-[calc(100%-1rem)] max-w-4xl gap-0 overflow-y-auto rounded-2xl border border-indigo-500/25 bg-[#0d1322]/96 p-4 text-gray-300 ring-0 duration-300 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 sm:w-[calc(100%-2rem)] sm:max-w-4xl sm:p-6 lg:p-7"
      >
        {/*
          Radix unmounts the dialog content while closed. Keying the body on
          the open session guarantees a fresh draft/step every time the
          explorer opens (fresh or prefilled for editing) without an effect.
        */}
        <ExplorerBody
          key={explorerSession}
          initialDraft={explorerInitialDraft}
          onClose={closeExplorer}
          onApply={applyRequirements}
        />
      </DialogContent>
    </Dialog>
  );
}

type ExplorerBodyProps = {
  initialDraft: BusinessRequirementsDraft | null;
  onClose: () => void;
  onApply: (requirements: BusinessRequirements) => void;
};

function ExplorerBody({ initialDraft, onClose, onApply }: ExplorerBodyProps) {
  const copy = businessExplorerCopy;
  const [step, setStep] = useState<ExplorerStep>(1);
  const [draft, setDraft] = useState<BusinessRequirementsDraft>(() =>
    initialDraft
      ? {
          ...initialDraft,
          challengeIds: [...initialDraft.challengeIds],
        }
      : { ...emptyBusinessDraft, challengeIds: [] },
  );
  const [errors, setErrors] = useState<RequirementFieldErrors>({});

  // Keep each step visible from its top when moving forward/back on mobile.
  useEffect(() => {
    const content = document.querySelector<HTMLElement>(
      '[data-slot="dialog-content"]',
    );
    if (content && typeof content.scrollTo === "function") {
      content.scrollTo({ top: 0 });
    }
  }, [step]);

  const contextualChallenges = useMemo(
    () => getContextualChallenges(draft.industryId),
    [draft.industryId],
  );

  const requirements =
    step === 3 ? buildBusinessRequirements(draft) : null;
  const recommendation = useMemo(
    () => (requirements ? buildBusinessRecommendation(requirements) : null),
    [requirements],
  );

  const selectedIndustryLabel =
    draft.industryId === "other"
      ? draft.customIndustry.trim() || industryById.other.label
      : industryById[draft.industryId ?? "other"].label;

  function handleIndustrySelect(id: IndustryId) {
    setDraft((previous) => ({
      ...previous,
      industryId: id,
      customIndustry:
        id === "other" && previous.industryId === "other"
          ? previous.customIndustry
          : "",
    }));
    setErrors((previous) =>
      clearFieldErrors(previous, ["industryId", "customIndustry"]),
    );
  }

  function toggleChallenge(id: ChallengeId) {
    setDraft((previous) => {
      const selected = previous.challengeIds.includes(id);
      return {
        ...previous,
        challengeIds: selected
          ? previous.challengeIds.filter((item) => item !== id)
          : [...previous.challengeIds, id],
      };
    });
    setErrors((previous) => clearFieldErrors(previous, ["challengeIds"]));
  }

  function handleContinue() {
    const nextErrors = validateBusinessStepOne(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) setStep(2);
  }

  function handleExplore() {
    const combined = {
      ...validateBusinessStepOne(draft),
      ...validateBusinessStepTwo(draft),
    };
    setErrors(combined);
    if (Object.keys(combined).length === 0) setStep(3);
  }

  function handlePreview() {
    if (!requirements) return;
    onApply(requirements);
  }

  return (
    <>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-3.5 right-3.5 z-10 rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 sm:top-4 sm:right-4"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        <div className="pr-10">
          <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-indigo-400 uppercase">
            <Sparkles className="size-3" aria-hidden="true" />
            {copy.eyebrow}
          </p>
          <DialogTitle className="text-xl leading-tight font-bold text-white sm:text-2xl">
            {copy.heading}
          </DialogTitle>
          <DialogDescription className="mt-1.5 text-xs leading-relaxed text-gray-300">
            {copy.subtitle}
          </DialogDescription>
        </div>

        <div className="mt-5">
          <StepIndicator step={step} />
        </div>

        {/* ------------------------------ Step 1 ------------------------------ */}
        {step === 1 ? (
          <div>
            <h3 className="text-sm font-semibold text-white">
              {copy.steps.business}
            </h3>
            <p className="mt-1 text-[11px] leading-relaxed text-gray-400">
              Choose the closest fit. You can add context about your workflow in
              the next step.
            </p>

            <fieldset
              className="mt-3"
              aria-describedby={
                errors.industryId ? "explorer-industry-error" : undefined
              }
            >
              <legend className="sr-only">{copy.steps.business}</legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {industries.map((industry) => {
                  const selected = draft.industryId === industry.id;
                  const tone = toneClasses[industry.tone];
                  return (
                    <label
                      key={industry.id}
                      className={cn(
                        "group relative flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors focus-within:ring-2 focus-within:ring-indigo-400/70 focus-within:ring-offset-2 focus-within:ring-offset-[#0d1322]",
                        selected
                          ? cn(tone.border, tone.surface)
                          : "border-white/[0.07] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]",
                      )}
                    >
                      <input
                        type="radio"
                        name="business-industry"
                        value={industry.id}
                        checked={selected}
                        onChange={() => handleIndustrySelect(industry.id)}
                        className="sr-only"
                      />
                      <span
                        className={cn(
                          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg",
                          selected
                            ? tone.iconTile
                            : "bg-white/[0.04] text-gray-300 group-hover:text-white",
                        )}
                      >
                        <PlaygroundIcon
                          name={industry.icon}
                          className="size-3.5"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-xs leading-snug font-semibold text-white">
                            {industry.label}
                          </span>
                          {selected ? (
                            <Check
                              className={cn("mt-0.5 size-3.5 shrink-0", tone.text)}
                              aria-hidden="true"
                            />
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-gray-400">
                          {industry.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            {errors.industryId ? (
              <p
                id="explorer-industry-error"
                role="alert"
                className={FIELD_ERROR_CLASSES}
              >
                {errors.industryId}
              </p>
            ) : null}

            <div
              className={cn(
                "mt-4 grid gap-3",
                draft.industryId === "other" && "sm:grid-cols-2",
              )}
            >
              <div>
                <label
                  htmlFor="explorer-business-name"
                  className={FIELD_LABEL_CLASSES}
                >
                  {copy.businessNameLabel}{" "}
                  <span className="font-normal text-gray-400">
                    ({copy.businessNameOptional})
                  </span>
                </label>
                <input
                  id="explorer-business-name"
                  type="text"
                  value={draft.businessName}
                  maxLength={BUSINESS_LIMITS.businessNameMax}
                  onChange={(event) => {
                    const value = event.target.value;
                    setDraft((previous) => ({
                      ...previous,
                      businessName: value,
                    }));
                    setErrors((previous) =>
                      clearFieldErrors(previous, ["businessName"]),
                    );
                  }}
                  placeholder={copy.businessNamePlaceholder}
                  className={cn(
                    FIELD_INPUT_CLASSES,
                    errors.businessName && "border-red-500/60",
                  )}
                  aria-invalid={errors.businessName ? true : undefined}
                  aria-describedby={
                    errors.businessName ? "explorer-business-error" : undefined
                  }
                />
                {errors.businessName ? (
                  <p
                    id="explorer-business-error"
                    role="alert"
                    className={FIELD_ERROR_CLASSES}
                  >
                    {errors.businessName}
                  </p>
                ) : null}
              </div>

              {draft.industryId === "other" ? (
                <div>
                  <label
                    htmlFor="explorer-custom-industry"
                    className={FIELD_LABEL_CLASSES}
                  >
                    {copy.customIndustryLabel}
                  </label>
                  <input
                    id="explorer-custom-industry"
                    type="text"
                    value={draft.customIndustry}
                    maxLength={BUSINESS_LIMITS.customIndustryMax}
                    onChange={(event) => {
                      const value = event.target.value;
                      setDraft((previous) => ({
                        ...previous,
                        customIndustry: value,
                      }));
                      setErrors((previous) =>
                        clearFieldErrors(previous, ["customIndustry"]),
                      );
                    }}
                    placeholder={copy.customIndustryPlaceholder}
                    className={cn(
                      FIELD_INPUT_CLASSES,
                      errors.customIndustry && "border-red-500/60",
                    )}
                    aria-invalid={errors.customIndustry ? true : undefined}
                    aria-describedby={
                      errors.customIndustry
                        ? "explorer-custom-industry-error"
                        : undefined
                    }
                  />
                  {errors.customIndustry ? (
                    <p
                      id="explorer-custom-industry-error"
                      role="alert"
                      className={FIELD_ERROR_CLASSES}
                    >
                      {errors.customIndustry}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <p className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] leading-relaxed text-gray-400">
              {copy.noBusinessNote}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
              <button
                type="button"
                onClick={onClose}
                className={secondaryButtonClasses}
              >
                {copy.closeLabel}
              </button>
              <button
                type="button"
                onClick={handleContinue}
                className={cn(primaryButtonClasses, "w-full sm:ml-auto sm:w-auto")}
              >
                <span>{copy.nextLabel}</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        {/* ------------------------------ Step 2 ------------------------------ */}
        {step === 2 ? (
          <div>
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
              <span className="font-mono text-[9px] tracking-[0.14em] text-gray-400 uppercase">
                Business
              </span>
              <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-200">
                {selectedIndustryLabel}
              </span>
              {draft.businessName.trim() ? (
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-gray-200">
                  {draft.businessName.trim()}
                </span>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap items-end justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">
                {copy.steps.challenges}
              </h3>
              <span
                aria-live="polite"
                className="font-mono text-[10px] text-gray-400"
              >
                {draft.challengeIds.length} selected
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-gray-400">
              {copy.challengeHint}
            </p>

            <fieldset
              className="mt-3"
              aria-describedby={
                errors.challengeIds ? "explorer-challenges-error" : undefined
              }
            >
              <legend className="sr-only">{copy.steps.challenges}</legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {contextualChallenges.map((challenge) => {
                  const checked = draft.challengeIds.includes(challenge.id);
                  const isCommon = isPrimaryChallengeForIndustry(
                    draft.industryId,
                    challenge.id,
                  );
                  return (
                    <label
                      key={challenge.id}
                      className={cn(
                        "group relative flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors focus-within:ring-2 focus-within:ring-indigo-400/70 focus-within:ring-offset-2 focus-within:ring-offset-[#0d1322]",
                        checked
                          ? "border-indigo-400/60 bg-indigo-500/10"
                          : "border-white/[0.07] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleChallenge(challenge.id)}
                        className="sr-only"
                      />
                      <span
                        className={cn(
                          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg",
                          checked
                            ? "bg-indigo-500/20 text-indigo-200"
                            : "bg-white/[0.04] text-gray-300 group-hover:text-white",
                        )}
                      >
                        <PlaygroundIcon
                          name={challenge.icon}
                          className="size-3.5"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs leading-snug font-semibold text-white">
                            {challenge.label}
                          </span>
                          {isCommon ? (
                            <span className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[8px] tracking-wide text-cyan-200 uppercase">
                              {copy.contextualLabel}
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-gray-400">
                          {challenge.description}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
                          checked
                            ? "border-indigo-400 bg-indigo-500 text-white"
                            : "border-white/20 bg-transparent text-transparent",
                        )}
                      >
                        <Check className="size-2.5" />
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            {errors.challengeIds ? (
              <p
                id="explorer-challenges-error"
                role="alert"
                className={FIELD_ERROR_CLASSES}
              >
                {errors.challengeIds}
              </p>
            ) : null}

            <div className="mt-4">
              <div className="mb-1 flex flex-wrap items-end justify-between gap-2">
                <label
                  htmlFor="explorer-details"
                  className="block text-xs font-medium text-gray-200"
                >
                  {copy.detailsLabel}{" "}
                  <span className="font-normal text-gray-400">
                    ({copy.detailsOptional})
                  </span>
                </label>
                <span className="font-mono text-[10px] text-gray-400">
                  {draft.details.length}/{BUSINESS_LIMITS.detailsMax}
                </span>
              </div>
              <textarea
                id="explorer-details"
                rows={3}
                value={draft.details}
                maxLength={BUSINESS_LIMITS.detailsMax}
                onChange={(event) => {
                  const value = event.target.value;
                  setDraft((previous) => ({
                    ...previous,
                    details: value,
                  }));
                  setErrors((previous) =>
                    clearFieldErrors(previous, ["details"]),
                  );
                }}
                placeholder={copy.detailsPlaceholder}
                className={cn(
                  FIELD_INPUT_CLASSES,
                  "min-h-24 resize-y leading-relaxed",
                  errors.details && "border-red-500/60",
                )}
                aria-invalid={errors.details ? true : undefined}
                aria-describedby={
                  errors.details ? "explorer-details-error" : undefined
                }
              />
              {errors.details ? (
                <p
                  id="explorer-details-error"
                  role="alert"
                  className={FIELD_ERROR_CLASSES}
                >
                  {errors.details}
                </p>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
              <button
                type="button"
                onClick={() => {
                  setErrors({});
                  setStep(1);
                }}
                className={secondaryButtonClasses}
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>{copy.backLabel}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className={secondaryButtonClasses}
              >
                {copy.closeLabel}
              </button>
              <button
                type="button"
                onClick={handleExplore}
                className={cn(primaryButtonClasses, "w-full sm:ml-auto sm:w-auto")}
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                <span>{copy.exploreLabel}</span>
              </button>
            </div>
          </div>
        ) : null}

        {/* ------------------------------ Step 3 ------------------------------ */}
        {step === 3 && requirements && recommendation ? (
          <div>
            <h3 className="text-sm font-semibold text-white">
              {copy.steps.solutions}
            </h3>
            <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.14em] text-indigo-300 uppercase">
                  {copy.recommendationEyebrow}
                </p>
                <h4 className="mt-1 text-base leading-snug font-bold text-white sm:text-lg">
                  {recommendation.mode === "discovery"
                    ? copy.discoveryTitle
                    : recommendation.solutionTitle}
                </h4>
                <p className="mt-1.5 max-w-3xl text-[11px] leading-relaxed text-gray-300">
                  {recommendation.mode === "discovery"
                    ? copy.discoveryDescription
                    : recommendation.summary}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-200">
                  {recommendation.industryLabel}
                </span>
                {recommendation.businessName ? (
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-gray-200">
                    {recommendation.businessName}
                  </span>
                ) : null}
              </div>
            </div>

            <ul
              aria-label="Selected challenges"
              className="mt-3 flex flex-wrap gap-1.5"
            >
              {recommendation.challenges.map((challenge) => (
                <li
                  key={challenge.id}
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1 text-[10px] text-gray-200"
                >
                  {challenge.label}
                </li>
              ))}
            </ul>

            {recommendation.mode === "recommendation" ? (
              <div className="mt-4 space-y-3">
                {recommendation.solutions.map((solution, index) => (
                  <SolutionCard
                    key={solution.id}
                    solution={solution}
                    primary={index === 0}
                  />
                ))}
                <p className="flex items-start gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/[0.06] p-3 text-[11px] leading-relaxed text-cyan-100">
                  <Info
                    className="mt-0.5 size-3.5 shrink-0 text-cyan-300"
                    aria-hidden="true"
                  />
                  <span>{copy.noAiNote}</span>
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-violet-400/30 bg-violet-500/[0.07] p-4">
                <h4 className="flex items-center gap-2 text-xs font-semibold text-white">
                  <ShieldCheck
                    className="size-3.5 text-violet-300"
                    aria-hidden="true"
                  />
                  {copy.discoveryPreviewTitle}
                </h4>
                <ol className="mt-3 grid gap-2 sm:grid-cols-2">
                  {copy.discoverySteps.map((item, index) => (
                    <li
                      key={item.title}
                      className="rounded-xl border border-white/[0.07] bg-[#070b16]/60 p-3"
                    >
                      <p className="font-mono text-[9px] text-violet-300">
                        0{index + 1}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-gray-300">
                        {item.description}
                      </p>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 text-[11px] leading-relaxed text-violet-100/80">
                  {copy.discoveryPreviewNote}
                </p>
              </div>
            )}

            <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <h4 className="font-mono text-[10px] tracking-[0.12em] text-gray-400 uppercase">
                Proposed workflow
              </h4>
              <ol className="mt-2 flex flex-wrap items-center gap-1.5">
                {recommendation.workflow.map((workflowStep, index) => (
                  <li
                    key={workflowStep.id}
                    className="flex items-center gap-1.5"
                  >
                    <span className="rounded-lg border border-indigo-400/25 bg-indigo-500/10 px-2 py-1 text-[10px] font-medium text-indigo-100">
                      {workflowStep.label}
                    </span>
                    {index < recommendation.workflow.length - 1 ? (
                      <ArrowRight
                        className="size-2.5 shrink-0 text-gray-400"
                        aria-hidden="true"
                      />
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <h4 className="font-mono text-[10px] tracking-[0.12em] text-gray-400 uppercase">
                {copy.summaryWorkflowLabel} · notes
              </h4>
              <p className="mt-1.5 text-[11px] leading-relaxed text-gray-300">
                {recommendation.sampleOutputText}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className={secondaryButtonClasses}
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>{copy.backLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className={secondaryButtonClasses}
              >
                <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                <span>{copy.editLabel}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className={secondaryButtonClasses}
              >
                {copy.closeLabel}
              </button>
              <button
                type="button"
                onClick={handlePreview}
                className={cn(primaryButtonClasses, "w-full sm:ml-auto sm:w-auto")}
              >
                <span>{copy.previewCtaLabel}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-gray-400">
              {copy.previewCtaNote}
            </p>
          </div>
        ) : null}
    </>
  );
}
