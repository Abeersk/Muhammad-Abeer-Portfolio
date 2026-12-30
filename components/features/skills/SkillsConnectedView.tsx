import type { CSSProperties } from "react";

import { Icon } from "@/components/shared/Icon";
import { cn } from "@/lib/utils";
import type {
  SkillGroup,
  SkillsContent,
  SkillTierFilter,
} from "@/types/portfolio";

import styles from "./skills.module.css";
import {
  filterGroupSkills,
  formatInspectorCount,
  formatSkillCount,
} from "./skills-helpers";

type SkillsConnectedViewProps = {
  groups: readonly SkillGroup[];
  content: SkillsContent;
  tier: SkillTierFilter;
  activeGroup: number;
  onSelectGroup: (index: number) => void;
};

type NetworkNodeProps = {
  group: SkillGroup;
  index: number;
  active: boolean;
  tier: SkillTierFilter;
  content: SkillsContent;
  onSelect: (index: number) => void;
};

function NetworkNode({
  group,
  index,
  active,
  tier,
  content,
  onSelect,
}: NetworkNodeProps) {
  const count = filterGroupSkills(group, tier).length;

  return (
    <button
      type="button"
      className={styles.networkNode}
      style={{ "--accent": group.color } as CSSProperties}
      data-group={index}
      aria-pressed={active}
      aria-label={`${group.label} ${formatSkillCount(count, content)}`}
      onClick={() => onSelect(index)}
    >
      <span className={styles.networkIcon} aria-hidden="true">
        <Icon name={group.icon} className="size-4" />
      </span>
      <span className="min-w-0">
        <strong>{group.label}</strong>{" "}
        <small>{formatSkillCount(count, content)}</small>
      </span>
    </button>
  );
}

/**
 * Connected alternative view from reference.html lines 2065-2117.
 * Both views derive from the same typed skill groups, and the shared
 * tier/active-group state keeps counts and chips synchronized.
 */
export function SkillsConnectedView({
  groups,
  content,
  tier,
  activeGroup,
  onSelectGroup,
}: SkillsConnectedViewProps) {
  const selectedGroup = groups[activeGroup] ?? groups[0];
  if (!selectedGroup) return null;

  const leftGroups = groups.slice(0, 3);
  const rightGroups = groups.slice(3);
  const matches = filterGroupSkills(selectedGroup, tier);
  const countText = formatInspectorCount(matches.length, tier, content);
  const accentStyle = { "--accent": selectedGroup.color } as CSSProperties;

  return (
    <div id="skill-connected-panel" className={styles.networkPanel}>
      <div className={styles.networkLayout}>
        <div
          className={styles.networkMap}
          aria-label={content.networkLabel}
          role="group"
        >
          <div className={cn(styles.networkSide, styles.networkSideLeft)}>
            {leftGroups.map((group, index) => (
              <NetworkNode
                key={group.id}
                group={group}
                index={index}
                active={index === activeGroup}
                tier={tier}
                content={content}
                onSelect={onSelectGroup}
              />
            ))}
          </div>

          <div className={styles.networkHub} aria-hidden="true">
            <div className={styles.hubRing}>
              <Icon name="layers" className="size-5" />
            </div>
          </div>

          <div className={cn(styles.networkSide, styles.networkSideRight)}>
            {rightGroups.map((group, offset) => {
              const index = offset + 3;
              return (
                <NetworkNode
                  key={group.id}
                  group={group}
                  index={index}
                  active={index === activeGroup}
                  tier={tier}
                  content={content}
                  onSelect={onSelectGroup}
                />
              );
            })}
          </div>
        </div>

        <div
          className={styles.inspector}
          aria-live="polite"
          aria-atomic="true"
        >
          <div className={styles.inspectorHeading}>
            <div
              id="skill-inspector-icon"
              className={styles.inspectorIcon}
              style={accentStyle}
              aria-hidden="true"
            >
              <Icon name={selectedGroup.icon} className="size-4" />
            </div>
            <div>
              <h3 id="skill-inspector-title">{selectedGroup.title}</h3>
              <p id="skill-inspector-count" className={styles.inspectorCount}>
                {countText}
              </p>
            </div>
          </div>

          <div id="skill-inspector-list" className={styles.inspectorList}>
            {matches.length === 0 ? (
              <p className="text-xs text-gray-400">{content.emptyMessage}</p>
            ) : (
              matches.map((skill) => (
                <span
                  key={skill.name}
                  className={styles.networkSkill}
                  data-tier={skill.tier}
                  title={skill.tier}
                >
                  {skill.name}
                </span>
              ))
            )}
          </div>

          <div
            className={styles.legend}
            aria-label="Skill levels"
          >
            {content.legendTiers.map((legendTier) => (
              <span key={legendTier.id}>
                <i style={{ background: legendTier.color }} aria-hidden="true" />
                {legendTier.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
