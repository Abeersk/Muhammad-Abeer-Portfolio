import { Info } from "lucide-react";

import { AutomationPlayground } from "@/components/features/playground/AutomationPlayground";
import { BusinessDiscovery } from "@/components/features/playground/BusinessDiscovery";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Reveal } from "@/components/shared/Reveal";
import { automationPlaygroundCopy } from "@/data/automation-playground";

/**
 * AI Automation Playground + Business Solutions Discovery section.
 *
 * Sits between Featured Projects and the existing MCP Lab (`#simulator`):
 * - `AutomationPlayground` is the client island for the three standard
 *   scenarios plus one temporary personalized scenario.
 * - `BusinessDiscovery` is the compact problem-first process and CTA that
 *   opens the shared Business Solutions Explorer modal.
 *
 * Both islands share temporary React state through `AutomationProvider`
 * mounted in `app/layout.tsx`.
 */
export function AutomationPlaygroundSection() {
  const copy = automationPlaygroundCopy;

  return (
    <Section
      id="automation-playground"
      className="relative overflow-hidden"
      aria-labelledby="automation-playground-heading"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[26rem] w-[52rem] max-w-full -translate-x-1/2 rounded-full bg-indigo-600/[0.07] blur-3xl"
      />

      <Container className="relative">
        <Reveal className="mx-auto mb-8 max-w-3xl text-center">
          <span className="font-mono text-xs tracking-widest text-indigo-400 uppercase">
            {copy.eyebrow}
          </span>
          <h2
            id="automation-playground-heading"
            tabIndex={-1}
            className="mt-2 text-3xl font-bold text-white focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-400 sm:text-4xl"
          >
            AI Automation <span className="gradient-text">Playground</span>
          </h2>
          <p className="mt-2 text-xs text-gray-400 sm:text-sm">
            {copy.description}
          </p>
          <p className="mt-4 inline-flex max-w-2xl items-start gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2 text-left font-mono text-[10px] leading-relaxed text-gray-300 sm:text-[11px]">
            <Info
              className="mt-0.5 size-3.5 shrink-0 text-indigo-300"
              aria-hidden="true"
            />
            <span>{copy.demoHint}</span>
          </p>
        </Reveal>

        <AutomationPlayground />
        <BusinessDiscovery />
      </Container>
    </Section>
  );
}
