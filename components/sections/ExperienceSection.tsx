import { Quote } from "lucide-react";

import { ExperienceTimeline } from "@/components/features/experience/ExperienceTimeline";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Reveal } from "@/components/shared/Reveal";
import { experienceContent } from "@/data/experience";

/**
 * Education & learning journey timeline + quote card from reference.html
 * lines 1295-1338. Entries and quote copy come from `data/experience.ts`.
 */
export function ExperienceSection() {
  return (
    <Section
      id="experience"
      className="relative"
      aria-labelledby="experience-heading"
    >
      <Container>
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <Reveal className="h-full lg:col-span-8">
            <div className="glass-card h-full rounded-2xl p-6 sm:p-8">
              <h2
                id="experience-heading"
                className="mb-1 text-2xl font-bold text-white"
              >
                {experienceContent.heading}
              </h2>
              <p className="mb-6 font-mono text-xs text-gray-400">
                {experienceContent.subheading}
              </p>
              <ExperienceTimeline entries={experienceContent.entries} />
            </div>
          </Reveal>

          <Reveal className="h-full lg:col-span-4">
            <div className="glass-card flex h-full flex-col justify-between rounded-2xl border-indigo-500/30 p-6 sm:p-8">
              <div>
                <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-indigo-500/10 text-lg text-indigo-400">
                  <Quote className="size-4" aria-hidden="true" />
                </div>
                <blockquote className="text-base leading-relaxed text-gray-200 italic">
                  {experienceContent.quote}
                </blockquote>
              </div>
              <div className="mt-6 border-t border-gray-800 pt-4">
                <p className="font-signature text-3xl text-indigo-400">
                  {experienceContent.signature}
                </p>
                <p className="mt-1 font-mono text-[11px] text-gray-400">
                  {experienceContent.location}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
