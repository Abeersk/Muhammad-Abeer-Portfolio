"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";

import {
  automationPlaygroundCopy,
  businessDiscoveryStages,
} from "@/data/automation-playground";
import { useDocumentVisibility } from "@/hooks/use-document-visibility";
import { useInView } from "@/hooks/use-in-view";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import type { AutomationTone } from "@/types/automation";

import { useAutomation } from "./automation-context";
import { PlaygroundIcon } from "./PlaygroundIcon";
import { primaryButtonClasses, toneClasses } from "./playground-styles";

/** How long each stage stays highlighted during the gentle auto sequence. */
export const DISCOVERY_AUTO_ADVANCE_MS = 3200;

const STAGE_TONES: readonly AutomationTone[] = [
  "indigo",
  "cyan",
  "violet",
  "emerald",
  "amber",
];

/**
 * Compact five-stage discovery process below the playground.
 *
 * While in view (and when motion is allowed, the tab is visible, and the
 * visitor has not interacted yet) the active highlight steps forward through
 * the five stages. Hover, focus, or click selects a stage immediately and
 * stops the automatic sequence so the visitor stays in control. The detail
 * panel has a reserved minimum height to avoid layout shifts.
 */
export function BusinessDiscovery() {
  const copy = automationPlaygroundCopy.discovery;
  const { openExplorer } = useAutomation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [userEngaged, setUserEngaged] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const hidden = useDocumentVisibility();
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.25 });

  useEffect(() => {
    if (userEngaged || reducedMotion || hidden || !inView) return;
    const timer = setInterval(() => {
      setActiveIndex(
        (previous) => (previous + 1) % businessDiscoveryStages.length,
      );
    }, DISCOVERY_AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [userEngaged, reducedMotion, hidden, inView]);

  const selectStage = useCallback((index: number) => {
    setUserEngaged(true);
    setActiveIndex(index);
  }, []);

  const activeStage =
    businessDiscoveryStages[activeIndex] ?? businessDiscoveryStages[0];
  if (!activeStage) return null;
  const activeTone = toneClasses[STAGE_TONES[activeIndex] ?? "indigo"];

  return (
    <div
      ref={ref}
      id="business-solutions"
      data-testid="business-discovery"
      className="mt-12 scroll-mt-28 border-t border-white/[0.07] pt-10"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-indigo-300 uppercase sm:text-xs">
            {copy.eyebrow}
          </p>
          <h3
            id="business-discovery-heading"
            className="mt-2 text-2xl leading-tight font-bold text-white sm:text-3xl"
          >
            {copy.heading}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-gray-300 sm:text-sm">
            {copy.description}
          </p>
        </div>

        <p className="inline-flex max-w-md items-start gap-2 self-start rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 font-mono text-[10px] leading-relaxed text-gray-300 lg:max-w-xs lg:self-auto">
          <Sparkles
            className="mt-0.5 size-3 shrink-0 text-indigo-300"
            aria-hidden="true"
          />
          <span>{copy.approachLabel}</span>
        </p>
      </div>

      <p className="mt-5 text-[11px] leading-relaxed text-gray-400">
        {copy.stageHint}
      </p>

      <ol
        aria-label={copy.stagesLabel}
        className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-5 sm:gap-3"
      >
        {businessDiscoveryStages.map((stage, index) => {
          const active = index === activeIndex;
          const tone = toneClasses[STAGE_TONES[index] ?? "indigo"];
          return (
            <li key={stage.id} className="relative flex sm:block">
              <button
                type="button"
                aria-pressed={active}
                aria-controls="discovery-stage-detail"
                data-stage-id={stage.id}
                onClick={() => selectStage(index)}
                onMouseEnter={() => selectStage(index)}
                onFocus={() => selectStage(index)}
                className={cn(
                  "group flex h-full w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 sm:flex-col sm:items-start sm:gap-2.5",
                  active
                    ? cn(
                        tone.border,
                        tone.surface,
                        "shadow-[0_0_28px_-18px_rgba(129,140,248,0.9)]",
                      )
                    : "border-white/[0.07] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                    active
                      ? tone.iconTile
                      : "bg-white/[0.04] text-gray-400 group-hover:text-gray-200",
                  )}
                >
                  <PlaygroundIcon name={stage.icon} className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block font-mono text-[9px] tracking-[0.12em] uppercase",
                      active ? tone.text : "text-gray-400",
                    )}
                  >
                    {stage.tag}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block text-[11px] leading-snug font-semibold sm:text-xs",
                      active ? "text-white" : "text-gray-300",
                    )}
                  >
                    {stage.title}
                  </span>
                </span>
              </button>

              {index < businessDiscoveryStages.length - 1 ? (
                <>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-full left-[1.65rem] h-2 w-px sm:hidden",
                      index < activeIndex
                        ? "bg-indigo-400/60"
                        : "bg-white/10",
                    )}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-1/2 -right-3 hidden h-px w-3 sm:block",
                      index < activeIndex
                        ? "bg-indigo-400/60"
                        : "bg-white/10",
                    )}
                  />
                </>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div
        id="discovery-stage-detail"
        data-testid="discovery-stage-detail"
        className={cn(
          "mt-3 flex min-h-[6.75rem] items-start gap-3 rounded-2xl border bg-[#050811]/70 p-4 transition-colors duration-300",
          activeTone.border,
        )}
      >
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10",
            activeTone.iconTile,
          )}
        >
          <PlaygroundIcon name={activeStage.icon} className="size-4" />
        </span>
        <div className="min-w-0">
          <p
            className={cn(
              "font-mono text-[10px] tracking-[0.14em] uppercase",
              activeTone.text,
            )}
          >
            {activeStage.tag}
          </p>
          <h4 className="mt-0.5 text-sm font-semibold text-white">
            {activeStage.title}
          </h4>
          <p className="mt-1 max-w-4xl text-xs leading-relaxed text-gray-300">
            {activeStage.description}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={openExplorer}
          className={cn(primaryButtonClasses, "self-start")}
        >
          <span>{copy.ctaLabel}</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </button>
        <p className="text-xs leading-relaxed text-gray-400 sm:text-right">
          {copy.supportingText}
        </p>
      </div>
    </div>
  );
}
