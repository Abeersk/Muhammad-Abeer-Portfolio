"use client";

import { useCallback, useState } from "react";
import {
  ArrowUpRight,
  LoaderCircle,
  Play,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

import { SimulationNotice } from "@/components/shared/SimulationNotice";
import {
  automationPlaygroundCopy,
  standardScenarios,
} from "@/data/automation-playground";
import { cn } from "@/lib/utils";
import type {
  AutomationScenario,
  AutomationStatus,
} from "@/types/automation";

import { useAutomation } from "./automation-context";
import { AutomationVisualizer } from "./AutomationVisualizer";
import {
  primaryButtonClasses,
  secondaryButtonClasses,
  toneClasses,
} from "./playground-styles";
import { ScenarioTabs } from "./ScenarioTabs";
import { useAutomationPlayback } from "./useAutomationPlayback";
import { WorkflowTimeline } from "./WorkflowTimeline";

type ScenarioStageProps = {
  scenario: AutomationScenario;
  /** Personalized previews auto-run when mounted. */
  autoStart: boolean;
  /** One subtle intro run for the first standard scenario in view. */
  autoRunOnView: boolean;
  onAutoRun: () => void;
  onEditRequirements: () => void;
  onDiscussBusiness: () => void;
};

function stageAnnouncement(
  status: AutomationStatus,
  activeIndex: number,
  scenario: AutomationScenario,
): string {
  const copy = automationPlaygroundCopy;
  if (status === "complete") {
    return `${copy.stateMessages.completeTitle} — ${copy.stateMessages.completeDescription}`;
  }
  if (status === "running") {
    const step = scenario.steps[activeIndex];
    if (step) {
      return `${copy.progressLabel} ${Math.min(activeIndex + 1, scenario.steps.length)} / ${scenario.steps.length}: ${step.label}`;
    }
    return copy.stateMessages.runningTitle;
  }
  return copy.stateMessages.idleTitle;
}

function ScenarioStage({
  scenario,
  autoStart,
  autoRunOnView,
  onAutoRun,
  onEditRequirements,
  onDiscussBusiness,
}: ScenarioStageProps) {
  const copy = automationPlaygroundCopy;
  const accent = toneClasses[scenario.tone];
  const {
    stageRef,
    status,
    activeIndex,
    progressPercent,
    isAnimating,
    suspended,
    run,
    replay,
    reset,
  } = useAutomationPlayback({
    stepCount: scenario.steps.length,
    autoStart,
    autoRunOnView,
    onAutoRun,
  });

  const isRunning = status === "running";
  const isComplete = status === "complete";
  const isIdle = status === "idle";
  const stepNumber =
    isRunning || isComplete
      ? Math.min(activeIndex + 1, scenario.steps.length)
      : 0;

  return (
    <div
      ref={stageRef}
      id="automation-stage-panel"
      role="tabpanel"
      aria-labelledby={`scenario-tab-${scenario.tabId}`}
      className="mt-5 min-w-0 scroll-mt-28 outline-none"
      data-scenario={scenario.id}
      data-personalized={scenario.isPersonalized ? "true" : "false"}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p
            className={cn(
              "font-mono text-[10px] font-semibold tracking-[0.16em] uppercase",
              accent.text,
            )}
          >
            {scenario.eyebrow}
          </p>
          <h3 className="mt-1.5 text-xl leading-tight font-bold text-white sm:text-2xl">
            {scenario.title}
          </h3>
          <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-gray-300 sm:text-sm">
            {scenario.description}
          </p>
        </div>

        {scenario.isPersonalized ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-indigo-400/35 bg-indigo-500/10 px-2.5 py-1 font-mono text-[10px] tracking-wide text-indigo-200 uppercase">
            <Sparkles className="size-3" aria-hidden="true" />
            {copy.personalBadge}
          </span>
        ) : null}
      </div>

      <SimulationNotice
        badges={copy.demoBadges}
        text={scenario.sampleNotice}
        className="mt-3"
      />

      <div className="mt-4">
        <AutomationVisualizer
          scenario={scenario}
          status={status}
          activeIndex={activeIndex}
          isAnimating={isAnimating}
        />
      </div>

      <div className="mt-4">
        <WorkflowTimeline
          scenario={scenario}
          status={status}
          activeIndex={activeIndex}
        />
      </div>

      <div className="mt-4 rounded-2xl border border-white/[0.07] bg-[#050811]/70 p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9px] tracking-wide uppercase",
                isComplete
                  ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
                  : isRunning
                    ? cn(accent.border, accent.surface, accent.text)
                    : "border-slate-600/60 bg-slate-500/10 text-slate-300",
              )}
            >
              {isRunning ? (
                <LoaderCircle
                  className="size-2.5 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : null}
              {copy.statusLabels[status]}
            </span>
            <span className="truncate font-mono text-[10px] text-gray-400">
              {copy.progressLabel}{" "}
              <span className="text-gray-200">
                {stepNumber || "–"} / {scenario.steps.length}
              </span>
            </span>
            {isRunning && suspended ? (
              <span className="hidden font-mono text-[10px] text-gray-400 sm:inline">
                · Paused while off screen
              </span>
            ) : null}
          </div>
          <span
            className="font-mono text-[10px] text-gray-400"
            aria-hidden="true"
          >
            {progressPercent}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label={copy.stepCounterLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
          aria-valuetext={`${copy.progressLabel} ${stepNumber || 0} / ${scenario.steps.length}`}
          className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]"
        >
          <div
            className={cn(
              "h-full rounded-full bg-gradient-to-r transition-[width] duration-500 ease-out motion-reduce:transition-none",
              accent.gradient,
            )}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p role="status" aria-live="polite" className="sr-only">
          {stageAnnouncement(status, activeIndex, scenario)}
        </p>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {scenario.isPersonalized ? (
            <>
              <button
                type="button"
                onClick={replay}
                disabled={isRunning}
                aria-label={copy.replaySimulationLabel}
                className={cn(primaryButtonClasses, "min-w-[10.5rem]")}
              >
                {isRunning ? (
                  <LoaderCircle
                    className="size-3.5 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                ) : (
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                )}
                <span>
                  {isRunning ? copy.runningLabel : copy.replaySimulationLabel}
                </span>
              </button>
              <button
                type="button"
                onClick={onEditRequirements}
                className={secondaryButtonClasses}
              >
                <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                <span>{copy.personalEditLabel}</span>
              </button>
              <button
                type="button"
                onClick={onDiscussBusiness}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-400/45 bg-indigo-500/10 px-4 py-2.5 text-xs font-semibold text-indigo-100 transition-colors hover:border-indigo-300/70 hover:bg-indigo-500/20 hover:text-white"
              >
                <span>{copy.personalDiscussLabel}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={reset}
                disabled={isIdle}
                className={secondaryButtonClasses}
              >
                <RotateCcw className="size-3.5 rotate-180" aria-hidden="true" />
                <span>{copy.resetLabel}</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={run}
                disabled={isRunning}
                className={cn(primaryButtonClasses, "min-w-[9.5rem]")}
              >
                {isRunning ? (
                  <LoaderCircle
                    className="size-3.5 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                ) : (
                  <Play className="size-3.5" aria-hidden="true" />
                )}
                <span>
                  {isRunning ? copy.runningLabel : copy.runLabel}
                </span>
              </button>
              <button
                type="button"
                onClick={replay}
                disabled={!isComplete}
                className={secondaryButtonClasses}
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>{copy.replayLabel}</span>
              </button>
              <button
                type="button"
                onClick={reset}
                disabled={isIdle}
                className={secondaryButtonClasses}
              >
                <RotateCcw
                  className="size-3.5 rotate-180"
                  aria-hidden="true"
                />
                <span>{copy.resetLabel}</span>
              </button>
            </>
          )}
        </div>

        {scenario.isPersonalized ? (
          <p className="mt-3 flex items-start gap-2 border-t border-white/[0.06] pt-3 font-mono text-[10px] leading-relaxed text-gray-400">
            <ShieldCheck
              className="mt-0.5 size-3.5 shrink-0 text-emerald-300"
              aria-hidden="true"
            />
            <span>{copy.personalDataNote}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Interactive AI Automation Playground client island.
 *
 * Renders the standard scenario tabs plus one temporary personalized tab when
 * the Business Solutions Explorer has produced requirements. Each scenario is
 * mounted with `key={scenario.key}`, so switching tabs, editing requirements,
 * removing the personalized tab, or unmounting the section cancels every
 * pending playback timer. The first standard scenario executes one subtle
 * introductory run when the stage first enters the viewport.
 */
export function AutomationPlayground() {
  const {
    activeTab,
    personalized,
    selectTab,
    removePersonalized,
    openExplorer,
    discussBusiness,
  } = useAutomation();
  const [introConsumed, setIntroConsumed] = useState(false);

  const handleAutoRun = useCallback(() => {
    setIntroConsumed(true);
  }, []);

  const standardScenario =
    standardScenarios.find((item) => item.tabId === activeTab) ??
    standardScenarios[0];
  const activeScenario =
    activeTab === "personalized" && personalized
      ? personalized.scenario
      : standardScenario;

  if (!activeScenario) return null;

  const isPersonalized = activeScenario.isPersonalized;

  return (
    <div
      data-testid="automation-playground"
      className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-[#080d1a]/75 p-3 shadow-[0_28px_80px_-48px_rgba(99,102,241,0.65)] sm:p-5 lg:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-56 w-[42rem] max-w-full -translate-x-1/2 rounded-full bg-indigo-500/[0.08] blur-3xl"
      />
      <div className="relative">
        <ScenarioTabs
          activeTab={activeTab}
          personalized={personalized}
          onSelect={selectTab}
          onRemovePersonalized={removePersonalized}
          onOpenExplorer={openExplorer}
        />

        <ScenarioStage
          key={activeScenario.key}
          scenario={activeScenario}
          autoStart={isPersonalized}
          autoRunOnView={!introConsumed && !isPersonalized}
          onAutoRun={handleAutoRun}
          onEditRequirements={openExplorer}
          onDiscussBusiness={discussBusiness}
        />
      </div>
    </div>
  );
}
