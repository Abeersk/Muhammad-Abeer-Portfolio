"use client";

import { useEffect } from "react";

import { useDocumentVisibility } from "@/hooks/use-document-visibility";
import { useInView } from "@/hooks/use-in-view";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import type { ExperienceTone, TimelineEntry } from "@/types/portfolio";

/**
 * Travel duration of the light pulse in milliseconds. Must stay in sync with
 * the 50% travel keyframe and `TRAVEL_MS` dot-delay calculation below so each
 * dot illuminates exactly as the pulse reaches it.
 */
const TRAVEL_MS = 2400;

const dotToneClasses: Record<ExperienceTone, string> = {
  blue: "bg-blue-500",
  indigo: "bg-indigo-500",
  purple: "bg-purple-500",
};

type ExperienceTimelineProps = {
  entries: readonly TimelineEntry[];
};

/**
 * Education & learning journey timeline from reference.html lines 1302-1335.
 *
 * A decorative blue → indigo → purple light pulse travels down the existing
 * vertical line while the section is visible, briefly illuminating each dot in
 * sequence. Motion is CSS-driven and only attached while in view, the tab is
 * visible, and reduced motion is not requested.
 */
export function ExperienceTimeline({ entries }: ExperienceTimelineProps) {
  const reducedMotion = usePrefersReducedMotion();
  const documentHidden = useDocumentVisibility();
  const { ref: timelineRef, inView } = useInView<HTMLDivElement>({
    threshold: 0.15,
  });

  const flowActive = inView && !documentHidden && !reducedMotion;

  useEffect(() => {
    const container = timelineRef.current;
    if (!container) return;

    const dots = Array.from(
      container.querySelectorAll<HTMLElement>("[data-timeline-dot]"),
    );
    let frame: number | null = null;

    const measure = () => {
      frame = null;
      const bounds = container.getBoundingClientRect();
      if (bounds.height <= 0) return;

      container.style.setProperty(
        "--timeline-line-height",
        `${Math.round(bounds.height)}px`,
      );

      for (const dot of dots) {
        const rect = dot.getBoundingClientRect();
        const center = rect.top + rect.height / 2 - bounds.top;
        const progress = Math.min(Math.max(center / bounds.height, 0), 1);
        dot.style.setProperty(
          "--timeline-dot-delay",
          `${Math.round(progress * TRAVEL_MS)}ms`,
        );
      }
    };

    const scheduleMeasure = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(measure);
    };

    measure();

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(scheduleMeasure);
      observer.observe(container);
    }

    window.addEventListener("resize", scheduleMeasure, { passive: true });
    return () => {
      window.removeEventListener("resize", scheduleMeasure);
      observer?.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [timelineRef]);

  return (
    <div
      ref={timelineRef}
      data-timeline-flow={flowActive ? "running" : "idle"}
      className="timeline-flow relative ml-2 border-l border-gray-800 pl-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-8 w-16 overflow-hidden"
      >
        <span className="timeline-flow-pulse" />
      </div>

      <div className="relative space-y-6">
        {entries.map((entry) => (
          <div key={entry.id} className="relative">
            <span
              aria-hidden="true"
              data-timeline-dot=""
              data-tone={entry.tone}
              className={cn(
                "timeline-flow-dot absolute top-1 -left-[27px] z-10 size-3.5 rounded-full border-2 border-[#070a14]",
                dotToneClasses[entry.tone],
              )}
            />
            <h3 className="text-sm font-bold text-white sm:text-base">
              {entry.title}
            </h3>
            <p className="mb-1 text-xs text-indigo-400">{entry.subtitle}</p>
            <p className="text-xs leading-relaxed text-gray-300">
              {entry.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
