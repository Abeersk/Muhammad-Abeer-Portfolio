import { Briefcase } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionBadge } from "@/components/layout/SectionBadge";
import { Icon } from "@/components/shared/Icon";
import { Reveal } from "@/components/shared/Reveal";
import { services } from "@/data/services";
import { cn } from "@/lib/utils";
import type { ServiceTone } from "@/types/portfolio";

/** Reference heading copy from reference.html lines 813-818. */
const serviceSectionCopy = {
  description:
    "Practical AI engineering and full-stack development focused on solving real business bottlenecks.",
  title: "Solutions I Can Build for Your Team",
} as const;

const toneClasses: Record<ServiceTone, string> = {
  purple: "border-purple-500/30 bg-purple-500/15 text-purple-400",
  emerald: "border-emerald-500/30 bg-emerald-500/15 text-emerald-400",
  cyan: "border-cyan-500/30 bg-cyan-500/15 text-cyan-400",
  blue: "border-blue-500/30 bg-blue-500/15 text-blue-400",
  pink: "border-pink-500/30 bg-pink-500/15 text-pink-400",
  indigo: "border-indigo-500/30 bg-indigo-500/15 text-indigo-400",
};

/**
 * Services & capabilities section from reference.html lines 810-854.
 * Copy, order, icons, and accent tones come from `data/services.ts`.
 */
export function ServicesSection() {
  return (
    <Section
      id="services"
      tone="alt"
      className="relative"
      aria-labelledby="services-heading"
    >
      <Container>
        <Reveal className="mb-12 max-w-3xl">
          <SectionBadge icon={Briefcase} className="mb-2">
            SERVICES_&amp;_CAPABILITIES
          </SectionBadge>
          <h2
            id="services-heading"
            className="text-3xl font-bold text-white sm:text-4xl"
          >
            {serviceSectionCopy.title}
          </h2>
          <p className="mt-2 text-xs text-gray-400 sm:text-sm">
            {serviceSectionCopy.description}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal
              key={service.id}
              delay={Math.min((index % 4) * 60, 180)}
              className="h-full"
            >
              <article className="glass-card h-full space-y-3 rounded-2xl p-6">
                <div
                  className={cn(
                    "flex size-11 items-center justify-center rounded-xl border text-lg",
                    toneClasses[service.tone],
                  )}
                >
                  <Icon name={service.icon} className="size-[18px]" />
                </div>
                <h3 className="text-base font-bold text-white">
                  {service.title}
                </h3>
                <p className="text-xs leading-relaxed text-gray-300">
                  {service.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
