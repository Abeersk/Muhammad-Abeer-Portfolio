"use client";

import { Terminal } from "lucide-react";

import { useTyping } from "@/hooks/use-typing";

type TypingHeadlineProps = {
  phrases: readonly string[];
  /** Stable screen-reader description; the animated text is aria-hidden. */
  srLabel: string;
};

/**
 * Hero typed role line from reference.html lines 493-496.
 * The min-height reserves space so animation never shifts layout.
 */
export function TypingHeadline({ phrases, srLabel }: TypingHeadlineProps) {
  const { containerRef, text } = useTyping({ phrases });

  return (
    <div className="flex min-h-[28px] items-center justify-center gap-2 font-mono text-xs font-semibold text-cyan-400 sm:text-sm lg:justify-start">
      <Terminal className="size-3.5 shrink-0 text-indigo-400" aria-hidden="true" />
      <span className="sr-only">{srLabel}</span>
      <span ref={containerRef} aria-hidden="true" className="inline-flex items-center gap-0.5">
        <span>{text}</span>
        <span className="animate-pulse text-indigo-400" aria-hidden="true">
          |
        </span>
      </span>
    </div>
  );
}
