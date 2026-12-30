"use client";

import { Check, CircleDot, LoaderCircle } from "lucide-react";

import { automationPlaygroundCopy } from "@/data/automation-playground";
import { cn } from "@/lib/utils";
import type {
  AutomationIconKey,
  AutomationResultEntry,
  AutomationResultSection,
  AutomationScenario,
  AutomationStatus,
} from "@/types/automation";

import { PlaygroundIcon } from "./PlaygroundIcon";
import { panelBaseClasses, statusToneClasses, toneClasses } from "./playground-styles";

type AutomationVisualizerProps = {
  scenario: AutomationScenario;
  status: AutomationStatus;
  activeIndex: number;
  /** True only while processing, in view, visible, and motion is allowed. */
  isAnimating: boolean;
};

const FLOW_PATHS = {
  inbound: [
    "M 0 90 L 132 90",
    "M 0 128 C 48 128 82 106 136 98",
    "M 0 52 C 48 52 82 74 136 82",
  ],
  outbound: [
    "M 228 90 L 360 90",
    "M 224 98 C 278 106 312 128 360 128",
    "M 224 82 C 278 74 312 52 360 52",
  ],
} as const;

function coreIconFor(scenario: AutomationScenario): AutomationIconKey {
  if (scenario.isPersonalized) return "workflow";
  if (scenario.visual === "inventory") return "boxes";
  if (scenario.visual === "knowledge") return "database";
  return "brain-circuit";
}

function ResultEntryRow({
  entry,
  fallbackTone,
}: {
  entry: AutomationResultEntry;
  fallbackTone: AutomationScenario["tone"];
}) {
  const tone = toneClasses[entry.tone ?? fallbackTone];
  return (
    <li className="flex items-start gap-2.5 rounded-lg border border-white/[0.05] bg-white/[0.02] p-2.5">
      <span
        className={cn(
          "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md",
          tone.iconTile,
        )}
      >
        <PlaygroundIcon
          name={entry.icon ?? "circle-check"}
          className="size-3.5"
        />
      </span>
      <div className="min-w-0">
        <p className="font-mono text-[10px] tracking-wide text-gray-400">
          {entry.label}
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed break-words whitespace-pre-line text-gray-200">
          {entry.value}
        </p>
      </div>
    </li>
  );
}

function ResultSectionView({
  section,
  scenario,
}: {
  section: AutomationResultSection;
  scenario: AutomationScenario;
}) {
  const accent = toneClasses[section.tone ?? scenario.tone];

  return (
    <section aria-label={section.label}>
      <h4 className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-gray-400 uppercase">
        <span
          className={cn("size-1.5 rounded-full bg-current", accent.text)}
          aria-hidden="true"
        />
        {section.label}
      </h4>

      {section.kind === "entries" && section.entries ? (
        <ul className="space-y-1.5">
          {section.entries.map((entry, index) => (
            <ResultEntryRow
              key={`${entry.label}-${index}`}
              entry={entry}
              fallbackTone={section.tone ?? scenario.tone}
            />
          ))}
        </ul>
      ) : null}

      {section.kind === "text" && section.text ? (
        <p className="rounded-xl border border-white/[0.06] bg-[#050811] p-3 text-[11px] leading-relaxed break-words whitespace-pre-line text-gray-200">
          {section.text}
        </p>
      ) : null}

      {section.kind === "list" && section.items ? (
        <ul className="space-y-1.5">
          {section.items.map((item, index) => (
            <li
              key={`${item}-${index}`}
              className="flex items-start gap-2 text-[11px] leading-relaxed text-gray-300"
            >
              <Check
                className="mt-0.5 size-3 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">{item}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {section.kind === "chips" && section.items ? (
        <ul className="flex flex-wrap gap-1.5">
          {section.items.map((item, index) => (
            <li
              key={`${item}-${index}`}
              className={cn(
                "rounded-lg border px-2 py-1 text-[10px] leading-snug font-medium",
                section.tone ? toneClasses[section.tone].chip : accent.chip,
              )}
            >
              {item}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

/**
 * Three-panel automation visualizer: labelled input (left), animated AI /
 * rules processing core with directional particles (center), and generated
 * result (right). Animation classes and SVG particles only mount while
 * `isAnimating`, which is false when idle, off screen, in a hidden tab, or
 * under reduced motion.
 */
export function AutomationVisualizer({
  scenario,
  status,
  activeIndex,
  isAnimating,
}: AutomationVisualizerProps) {
  const copy = automationPlaygroundCopy;
  const accent = toneClasses[scenario.tone];
  const coreIcon = coreIconFor(scenario);

  const inputActive = status === "running" && activeIndex === 0;
  const inputDone =
    status === "complete" || (status === "running" && activeIndex > 0);
  const outputComplete = status === "complete";
  const runningStep =
    status === "running" && activeIndex >= 0
      ? scenario.steps[activeIndex]
      : undefined;

  const centerTitle =
    status === "complete"
      ? copy.stateMessages.completeTitle
      : runningStep
        ? runningStep.label
        : copy.stateMessages.idleTitle;
  const centerDescription =
    status === "complete"
      ? copy.stateMessages.completeDescription
      : runningStep
        ? runningStep.description
        : copy.stateMessages.idleDescription;
  const centerIcon: AutomationIconKey =
    status === "complete"
      ? "circle-check"
      : runningStep
        ? runningStep.icon
        : coreIcon;
  const centerKicker =
    status === "complete"
      ? copy.statusLabels.complete
      : runningStep
        ? copy.stepModeLabels[runningStep.mode]
        : copy.statusLabels.idle;

  return (
    <div
      className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.08fr)_minmax(0,1.12fr)]"
      data-playground-status={status}
      data-playground-visual={scenario.visual}
    >
      {/* ------------------------------ Input ------------------------------ */}
      <section
        aria-labelledby="playground-input-heading"
        className={cn(
          panelBaseClasses,
          inputActive && cn(accent.border, accent.surface, "ring-1", accent.ring),
          !inputActive && inputDone && "border-emerald-500/20",
        )}
      >
        <header className="mb-3 flex items-center justify-between gap-2">
          <h3
            id="playground-input-heading"
            className="font-mono text-[10px] font-semibold tracking-[0.14em] text-gray-400 uppercase"
          >
            {copy.inputHeading}
          </h3>
          <span className="inline-flex max-w-[62%] items-center gap-1 truncate rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[9px] tracking-wide text-gray-300 uppercase">
            {scenario.input.sourceLabel}
          </span>
        </header>

        <div className="mb-3">
          <h4 className="text-sm font-semibold text-white">
            {scenario.input.title}
          </h4>
          {scenario.input.subtitle ? (
            <p className="mt-0.5 text-[11px] leading-relaxed text-gray-400">
              {scenario.input.subtitle}
            </p>
          ) : null}
        </div>

        <ul className="space-y-2 pb-3">
          {scenario.input.fields.map((field, index) => {
            const fieldTone = field.tone ? toneClasses[field.tone] : undefined;
            return (
              <li
                key={`${field.label}-${index}`}
                className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-lg",
                      fieldTone ? fieldTone.iconTile : "bg-white/[0.05] text-gray-300",
                    )}
                  >
                    <PlaygroundIcon
                      name={field.icon ?? "file-text"}
                      className="size-3.5"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <p className="font-mono text-[10px] tracking-wide text-gray-400">
                        {field.label}
                      </p>
                      {field.meta ? (
                        <span
                          className={cn(
                            "rounded-full border px-1.5 py-0.5 font-mono text-[9px]",
                            fieldTone
                              ? fieldTone.chip
                              : "border-white/10 bg-white/[0.03] text-gray-300",
                          )}
                        >
                          {field.meta}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed break-words whitespace-pre-line text-gray-200">
                      {field.value}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {scenario.input.note ? (
          <p className="mt-auto border-t border-white/[0.06] pt-3 font-mono text-[10px] leading-relaxed text-gray-400">
            {scenario.input.note}
          </p>
        ) : null}
      </section>

      {/* ------------------------------ Core ------------------------------- */}
      <section
        aria-labelledby="playground-core-heading"
        className={cn(
          panelBaseClasses,
          "overflow-hidden",
          status === "running" && cn(accent.border, accent.surface),
          status === "complete" && "border-emerald-500/25",
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b to-transparent opacity-80",
            accent.stageTint,
          )}
        />
        <header className="relative mb-1 flex items-center justify-between gap-2">
          <h3
            id="playground-core-heading"
            className="font-mono text-[10px] font-semibold tracking-[0.14em] text-gray-400 uppercase"
          >
            {copy.processingHeading}
          </h3>
          <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[9px] tracking-wide text-gray-300 uppercase">
            {scenario.isPersonalized ? "Personalized" : scenario.shortLabel}
          </span>
        </header>

        <div className="relative flex flex-1 flex-col items-center justify-center py-1">
          <div className="relative mx-auto aspect-[2/1] w-full max-w-[360px]">
            <svg
              viewBox="0 0 360 180"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
              focusable="false"
            >
              <g
                fill="none"
                stroke="rgba(148,163,184,0.16)"
                strokeWidth="1.4"
              >
                {[...FLOW_PATHS.inbound, ...FLOW_PATHS.outbound].map((path) => (
                  <path key={path} d={path} />
                ))}
              </g>

              {isAnimating ? (
                <g
                  fill="none"
                  stroke={accent.hex}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeDasharray="4 11"
                  opacity="0.8"
                  className="playground-dash"
                >
                  {[...FLOW_PATHS.inbound, ...FLOW_PATHS.outbound].map(
                    (path) => (
                      <path key={path} d={path} />
                    ),
                  )}
                </g>
              ) : null}

              {isAnimating
                ? [...FLOW_PATHS.inbound, ...FLOW_PATHS.outbound].flatMap(
                    (path, pathIndex) =>
                      [0, 1].map((particleIndex) => (
                        <circle
                          key={`${pathIndex}-${particleIndex}`}
                          r="2.2"
                          fill={accent.hex}
                          opacity="0.95"
                        >
                          <animateMotion
                            dur="1.7s"
                            begin={`${pathIndex * 0.22 + particleIndex * 0.85}s`}
                            repeatCount="indefinite"
                            path={path}
                          />
                        </circle>
                      )),
                  )
                : null}
            </svg>

            <div className="absolute top-1/2 left-1/2 aspect-square h-[56%] max-h-24 min-h-[4.5rem] -translate-x-1/2 -translate-y-1/2">
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -inset-5 rounded-full blur-2xl",
                  accent.glow,
                  isAnimating && "playground-soft-pulse",
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -inset-2 rounded-full border border-dashed border-white/25",
                  isAnimating && "playground-spin-slow",
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -inset-4 rounded-full border border-white/[0.07]",
                  isAnimating && "playground-spin-reverse",
                )}
              />
              <span
                className={cn(
                  "relative flex size-full items-center justify-center rounded-full bg-gradient-to-br shadow-[0_0_38px_-6px_rgba(99,102,241,0.55)]",
                  accent.orb,
                )}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-[3px] rounded-full border border-white/20 bg-[#070b16]/35"
                />
                <PlaygroundIcon
                  name={coreIcon}
                  strokeWidth={1.7}
                  className="relative size-8 text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.35)] sm:size-9"
                />
                {status === "complete" ? (
                  <span className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border-2 border-[#070b16] bg-emerald-500 text-white">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                ) : null}
              </span>
            </div>
          </div>

          <div
            className="mt-1 w-full rounded-xl border border-white/[0.06] bg-[#050811]/80 p-3"
            role="group"
            aria-label="Current processing stage"
          >
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-lg",
                  status === "complete"
                    ? "bg-emerald-500/15 text-emerald-300"
                    : status === "running"
                      ? cn("border border-white/10", accent.iconTile)
                      : "bg-white/[0.05] text-gray-300",
                )}
              >
                <PlaygroundIcon name={centerIcon} className="size-4" />
              </span>
              <div className="min-w-0">
                <p
                  className={cn(
                    "font-mono text-[9px] tracking-[0.14em] uppercase",
                    status === "complete" ? "text-emerald-300" : accent.text,
                  )}
                >
                  {centerKicker}
                </p>
                <p className="truncate text-xs font-semibold text-white">
                  {centerTitle}
                </p>
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-gray-300">
              {centerDescription}
            </p>
            {status === "running" ? (
              <div className="mt-2.5 flex items-center gap-2 font-mono text-[10px] text-gray-400">
                <LoaderCircle
                  className="size-3 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                <span>
                  {copy.progressLabel}{" "}
                  {Math.min(activeIndex + 1, scenario.steps.length)} /{" "}
                  {scenario.steps.length}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* ----------------------------- Output ------------------------------ */}
      <section
        aria-labelledby="playground-output-heading"
        className={cn(
          panelBaseClasses,
          "min-h-[34rem] sm:min-h-[38rem]",
          outputComplete && "border-emerald-500/25",
        )}
      >
        <header className="mb-3 flex items-center justify-between gap-2">
          <h3
            id="playground-output-heading"
            className="font-mono text-[10px] font-semibold tracking-[0.14em] text-gray-400 uppercase"
          >
            {copy.outputHeading}
          </h3>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9px] tracking-wide uppercase",
              status === "complete"
                ? statusToneClasses.complete
                : status === "running"
                  ? cn(statusToneClasses.running, accent.border)
                  : statusToneClasses.idle,
            )}
          >
            {status === "complete" ? (
              <Check className="size-2.5" aria-hidden="true" />
            ) : status === "running" ? (
              <LoaderCircle
                className="size-2.5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <CircleDot className="size-2.5" aria-hidden="true" />
            )}
            {copy.statusLabels[status]}
          </span>
        </header>

        {outputComplete ? (
          <div className="flex-1 space-y-3" data-testid="playground-result">
            <div>
              <p className="font-mono text-[10px] tracking-[0.12em] text-emerald-300 uppercase">
                {scenario.result.badge}
              </p>
              <h4 className="mt-1 text-sm leading-snug font-semibold text-white">
                {scenario.result.title}
              </h4>
              <p className="mt-1 text-[11px] leading-relaxed text-gray-400">
                {scenario.result.summary}
              </p>
            </div>

            {scenario.result.sections.map((section) => (
              <ResultSectionView
                key={section.id}
                section={section}
                scenario={scenario}
              />
            ))}

            {scenario.result.footer ? (
              <p className="border-t border-white/[0.06] pt-3 font-mono text-[10px] leading-relaxed text-gray-400">
                {scenario.result.footer}
              </p>
            ) : null}
          </div>
        ) : (
          <div
            className="flex min-h-[19rem] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#050811]/60 p-5 text-center"
            data-testid="playground-result-placeholder"
          >
            <span
              className={cn(
                "flex size-12 items-center justify-center rounded-2xl border border-white/10",
                status === "running" ? accent.iconTile : "bg-white/[0.03] text-gray-400",
              )}
            >
              {status === "running" ? (
                <LoaderCircle
                  className="size-5 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <PlaygroundIcon
                  name={scenario.isPersonalized ? "sparkles" : "file-check"}
                  className="size-5"
                />
              )}
            </span>
            <p className="mt-3 text-xs font-semibold text-white">
              {status === "running"
                ? copy.stateMessages.runningTitle
                : copy.stateMessages.outputIdleTitle}
            </p>
            <p className="mt-1 max-w-[16rem] text-[11px] leading-relaxed text-gray-400">
              {status === "running"
                ? copy.stateMessages.runningDescription
                : copy.stateMessages.outputIdleDescription}
            </p>
            {status === "running" ? (
              <div
                aria-hidden="true"
                className="mt-4 flex w-full max-w-[13rem] flex-col gap-2"
              >
                {[100, 78, 88].map((width, index) => (
                  <span
                    key={width}
                    className={cn(
                      "block h-1.5 rounded-full bg-white/[0.06]",
                      isAnimating && "playground-soft-pulse",
                    )}
                    style={{
                      width: `${width}%`,
                      animationDelay: `${index * 0.18}s`,
                    }}
                  />
                ))}
              </div>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
