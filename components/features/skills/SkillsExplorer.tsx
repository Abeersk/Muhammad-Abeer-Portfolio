"use client";

import { useState } from "react";
import { LayoutGrid, Layers, Network } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { SectionBadge } from "@/components/layout/SectionBadge";
import {
  defaultSkillGroupIndex,
  defaultSkillTier,
  skillGroups,
  skillsContent,
} from "@/data/skills";
import type { SkillTierFilter } from "@/types/portfolio";

import { SkillTierFilter as SkillTierFilterBar } from "./SkillTierFilter";
import { SkillsConnectedView } from "./SkillsConnectedView";
import { SkillsOverview } from "./SkillsOverview";
import styles from "./skills.module.css";

type SkillsView = "overview" | "connected";

type SkillsExplorerProps = {
  groups?: typeof skillGroups;
  content?: typeof skillsContent;
  initialGroup?: number;
  initialTier?: SkillTierFilter;
  initialView?: SkillsView;
};

/**
 * Technical Skills section (reference.html lines 1106-1239) with shared
 * tier/view/active-group state. Switching views preserves the tier filter and
 * inspected domain so both views stay in sync.
 */
export function SkillsExplorer({
  groups = skillGroups,
  content = skillsContent,
  initialGroup = defaultSkillGroupIndex,
  initialTier = defaultSkillTier,
  initialView = "overview",
}: SkillsExplorerProps) {
  const [tier, setTier] = useState<SkillTierFilter>(initialTier);
  const [view, setView] = useState<SkillsView>(initialView);
  const [activeGroup, setActiveGroup] = useState(initialGroup);

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative border-t border-gray-800/60 py-20"
    >
      <Container>
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <SectionBadge icon={Layers} className="mb-2">
              {content.badgeLabel}
            </SectionBadge>
            <h2
              id="skills-heading"
              className="text-3xl font-bold text-white sm:text-4xl"
            >
              {content.title}
            </h2>
            <p className="mt-1 text-xs text-gray-400 sm:text-sm">
              {content.description}
            </p>
          </div>
          <SkillTierFilterBar content={content} tier={tier} onChange={setTier} />
        </div>

        <div className={styles.toolbar}>
          <div
            className={styles.viewSwitch}
            role="group"
            aria-label={content.viewGroupLabel}
          >
            <button
              type="button"
              id="skills-grid-view"
              aria-pressed={view === "overview"}
              onClick={() => setView("overview")}
            >
              <LayoutGrid className="size-3.5" aria-hidden="true" />
              {content.views.overview}
            </button>
            <button
              type="button"
              id="skills-connected-view"
              aria-pressed={view === "connected"}
              onClick={() => setView("connected")}
            >
              <Network className="size-3.5" aria-hidden="true" />
              {content.views.connected}
            </button>
          </div>
        </div>

        <div hidden={view !== "overview"}>
          <SkillsOverview groups={groups} tier={tier} />
        </div>

        {view === "connected" ? (
          <SkillsConnectedView
            groups={groups}
            content={content}
            tier={tier}
            activeGroup={activeGroup}
            onSelectGroup={setActiveGroup}
          />
        ) : null}
      </Container>
    </section>
  );
}
