"use client";

import { useCallback, useMemo, useRef, type KeyboardEvent } from "react";
import { X } from "lucide-react";

import {
  automationPlaygroundCopy,
  standardScenarios,
} from "@/data/automation-playground";
import { cn } from "@/lib/utils";
import type {
  AutomationTabId,
  AutomationTone,
  PersonalizedScenario,
} from "@/types/automation";

import { PlaygroundIcon } from "./PlaygroundIcon";
import { toneClasses } from "./playground-styles";

type ScenarioTabsProps = {
  activeTab: AutomationTabId;
  personalized: PersonalizedScenario | null;
  onSelect: (tab: AutomationTabId) => void;
  onRemovePersonalized: () => void;
  onOpenExplorer: () => void;
};

type TabDescriptor = {
  id: AutomationTabId;
  label: string;
  icon: PersonalizedScenario["scenario"]["icon"];
  tone: AutomationTone;
  isPersonalized: boolean;
};

/**
 * Accessible scenario tablist: standard scenarios plus one temporary
 * personalized tab (when present) and a "+ Your Business" action that opens
 * the Business Solutions Explorer. Arrow keys / Home / End move between tabs.
 */
export function ScenarioTabs({
  activeTab,
  personalized,
  onSelect,
  onRemovePersonalized,
  onOpenExplorer,
}: ScenarioTabsProps) {
  const copy = automationPlaygroundCopy;
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());

  const tabs = useMemo<readonly TabDescriptor[]>(
    () => [
      ...standardScenarios.map((scenario) => ({
        id: scenario.tabId,
        label: scenario.label,
        icon: scenario.icon,
        tone: scenario.tone,
        isPersonalized: false,
      })),
      ...(personalized
        ? [
            {
              id: "personalized" as const,
              label: personalized.tabLabel,
              icon: personalized.scenario.icon,
              tone: personalized.scenario.tone,
              isPersonalized: true,
            },
          ]
        : []),
    ],
    [personalized],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      let nextIndex: number | null = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIndex = (currentIndex + 1) % tabs.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      }
      if (nextIndex === null) return;

      event.preventDefault();
      const nextTab = tabs[nextIndex];
      if (!nextTab) return;
      onSelect(nextTab.id);
      tabRefs.current.get(nextTab.id)?.focus();
    },
    [onSelect, tabs],
  );

  function registerTab(id: string, node: HTMLButtonElement | null) {
    if (node) {
      tabRefs.current.set(id, node);
    } else {
      tabRefs.current.delete(id);
    }
  }

  function renderTabButton(tab: TabDescriptor, index: number) {
    const active = activeTab === tab.id;
    const accent = toneClasses[tab.tone];
    return (
      <button
        key={tab.id}
        ref={(node) => registerTab(tab.id, node)}
        type="button"
        role="tab"
        id={`scenario-tab-${tab.id}`}
        aria-selected={active}
        aria-controls="automation-stage-panel"
        tabIndex={active ? 0 : -1}
        data-tab-id={tab.id}
        onClick={() => onSelect(tab.id)}
        onKeyDown={(event) => handleKeyDown(event, index)}
        className={cn(
          "inline-flex items-center gap-2 text-xs font-medium transition-all duration-200",
          // The personalized tab joins a neighbouring close button rendered
          // outside the tablist, so its right corners/edge stay square.
          tab.isPersonalized
            ? cn(
                "rounded-l-xl border border-r-0 px-3.5 py-2.5",
                active
                  ? cn(
                      "bg-[#101729] text-white shadow-[0_0_26px_-14px_rgba(129,140,248,0.9)]",
                      accent.border,
                    )
                  : "border-white/[0.07] bg-white/[0.02] text-gray-300 hover:border-white/20 hover:bg-white/[0.05] hover:text-white",
              )
            : cn(
                "rounded-xl border px-3.5 py-2.5",
                active
                  ? cn(
                      "bg-[#101729] text-white shadow-[0_0_26px_-14px_rgba(129,140,248,0.9)]",
                      accent.border,
                      accent.surface,
                    )
                  : "border-white/[0.07] bg-white/[0.02] text-gray-300 hover:border-white/20 hover:bg-white/[0.05] hover:text-white",
              ),
        )}
      >
        <PlaygroundIcon
          name={tab.icon}
          className={cn("size-3.5", active ? accent.text : "text-gray-400")}
        />
        <span>{tab.label}</span>
        {tab.isPersonalized ? (
          <span
            className={cn(
              "ml-0.5 rounded-full border px-1.5 py-0.5 font-mono text-[9px] tracking-wide uppercase",
              accent.chip,
            )}
          >
            Yours
          </span>
        ) : null}
      </button>
    );
  }

  const personalizedTab = personalized
    ? (tabs.find((tab) => tab.isPersonalized) ?? null)
    : null;
  const personalizedActive = activeTab === "personalized";
  const personalizedAccent = personalizedTab
    ? toneClasses[personalizedTab.tone]
    : null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/*
        `contents` lets the tablist participate in the outer wrapping flex row
        without becoming a single flex item, so the close button below can sit
        directly beside the personalized tab while remaining outside the
        tablist (a tablist may only own tabs).
      */}
      <div
        role="tablist"
        aria-label={copy.scenarioGroupLabel}
        className="contents"
      >
        {tabs.map((tab, index) => renderTabButton(tab, index))}
      </div>

      {personalized && personalizedAccent ? (
        <button
          type="button"
          aria-label={copy.personalTabCloseLabel}
          title={copy.personalTabCloseLabel}
          onClick={onRemovePersonalized}
          className={cn(
            "-ml-2 inline-flex items-center justify-center self-stretch rounded-r-xl border border-l border-l-white/10 px-2.5 text-gray-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-400",
            personalizedActive
              ? cn("bg-[#101729]", personalizedAccent.border)
              : "border-white/[0.07] bg-white/[0.02]",
          )}
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}

      <button
        type="button"
        onClick={onOpenExplorer}
        className="inline-flex items-center rounded-xl border border-dashed border-indigo-400/45 bg-indigo-500/[0.06] px-3.5 py-2.5 text-xs font-medium text-indigo-200 transition-colors hover:border-indigo-300/70 hover:bg-indigo-500/15 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
      >
        {copy.businessTabLabel}
      </button>
    </div>
  );
}
