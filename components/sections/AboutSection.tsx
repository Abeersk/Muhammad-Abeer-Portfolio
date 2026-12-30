import { Fragment } from "react";
import { Compass, User } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionBadge } from "@/components/layout/SectionBadge";
import { Icon } from "@/components/shared/Icon";
import { Reveal } from "@/components/shared/Reveal";
import { aboutContent } from "@/data/about";
import { cn } from "@/lib/utils";
import type {
  AboutEmphasis,
  AboutFactTone,
  AboutParagraph,
  LearningChipTone,
} from "@/types/portfolio";

import { CareerDirectionCard } from "./CareerDirectionCard";

const factToneClasses: Record<AboutFactTone, string> = {
  indigo: "bg-indigo-500/15 text-indigo-400",
  purple: "bg-purple-500/15 text-purple-400",
  blue: "bg-blue-500/15 text-blue-400",
};

const learningToneClasses: Record<LearningChipTone, string> = {
  indigo: "border-indigo-500/25",
  cyan: "border-cyan-500/25",
  emerald: "border-emerald-500/25",
  purple: "border-purple-500/25",
};

const emphasisClasses: Record<AboutEmphasis, string> = {
  strong: "font-semibold text-white",
  accent: "font-semibold text-indigo-300",
  cyan: "font-semibold text-cyan-300",
  emerald: "font-semibold text-emerald-300",
};

/**
 * About section from reference.html lines 727-808, refined into a balanced
 * two-column layout on desktop (55/45): the story, facts, and learning list on
 * the left, with the Forward Deployed Engineering card vertically centered on
 * the right. Below the desktop breakpoint the card stacks naturally after the
 * About content.
 */
export function AboutSection() {
  const { careerDirection } = aboutContent;
  const paragraphs: readonly AboutParagraph[] = aboutContent.paragraphs;

  return (
    <Section id="about" className="relative" aria-labelledby="about-heading">
      <Container>
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] xl:items-center xl:gap-x-10">
          <div className="flex min-w-0 flex-col gap-7">
            <Reveal className="space-y-6">
              <div className="space-y-4">
                <SectionBadge icon={User}>
                  {aboutContent.badgeLabel}
                </SectionBadge>
                <h2
                  id="about-heading"
                  className="text-3xl font-bold text-white sm:text-4xl"
                >
                  {aboutContent.title}
                </h2>
              </div>

              <div className="max-w-2xl space-y-3.5 sm:space-y-4">
                {paragraphs.map((paragraph, paragraphIndex) => (
                  <p
                    key={paragraphIndex}
                    className="text-sm leading-relaxed text-gray-300 sm:text-[15px]"
                  >
                    {paragraph.map((segment, segmentIndex) => {
                      const tone = segment.emphasis
                        ? emphasisClasses[segment.emphasis]
                        : undefined;

                      return (
                        <Fragment key={`${paragraphIndex}-${segmentIndex}`}>
                          {tone ? (
                            <span className={tone}>{segment.text}</span>
                          ) : (
                            segment.text
                          )}
                        </Fragment>
                      );
                    })}
                  </p>
                ))}
              </div>

              <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-3">
                {aboutContent.facts.map((fact) => (
                  <div
                    key={fact.id}
                    className="glass-card flex h-full min-w-0 items-center gap-3 rounded-xl p-3.5"
                  >
                    <div
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg",
                        factToneClasses[fact.tone],
                      )}
                    >
                      <Icon name={fact.icon} className="size-3.5" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-mono text-[10px] tracking-wide text-gray-400 sm:text-[11px]">
                        {fact.label}
                      </p>
                      <p className="text-[13px] leading-snug font-semibold text-white">
                        {fact.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h3 className="mb-3 flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-indigo-300 uppercase">
                  <Compass
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  {aboutContent.learningTitle}
                </h3>
                <ul className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2">
                  {aboutContent.learning.map((chip) => (
                    <li
                      key={chip.label}
                      className={cn(
                        "glass-card flex min-w-0 items-center rounded-lg border px-3 py-2 font-mono text-xs leading-snug text-gray-200",
                        learningToneClasses[chip.tone],
                      )}
                    >
                      {chip.label}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <CareerDirectionCard
            content={careerDirection}
            className="min-w-0"
          />
        </div>
      </Container>
    </Section>
  );
}
