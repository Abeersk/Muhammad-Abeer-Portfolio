import { Terminal } from "lucide-react";

import { SimulatorPanel } from "@/components/features/simulator/SimulatorPanel";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionBadge } from "@/components/layout/SectionBadge";
import { SimulationNotice } from "@/components/shared/SimulationNotice";
import { simulatorContent } from "@/data/simulator";

/**
 * MCP Workflow Lab section (reference.html lines 1004-1104).
 * Server wrapper around the simulator client island; the cyan notice makes
 * clear that execution is a browser-only local simulation.
 */
export function SimulatorSection() {
  return (
    <Section
      id="simulator"
      tone="alt"
      className="relative"
      aria-labelledby="simulator-heading"
    >
      <Container>
        <div className="mx-auto mb-8 max-w-3xl text-center">
          <SectionBadge icon={Terminal} tone="emerald" className="mb-2">
            {simulatorContent.badgeLabel}
          </SectionBadge>
          <h2
            id="simulator-heading"
            className="text-3xl font-bold text-white sm:text-4xl"
          >
            {simulatorContent.title}
          </h2>
          <p className="mt-2 text-xs text-gray-400 sm:text-sm">
            {simulatorContent.description}
          </p>
          <SimulationNotice
            badges={simulatorContent.noticeBadges}
            text={simulatorContent.simulatedNotice}
            className="mx-auto mt-4 max-w-2xl"
          />
        </div>

        <SimulatorPanel />
      </Container>
    </Section>
  );
}
