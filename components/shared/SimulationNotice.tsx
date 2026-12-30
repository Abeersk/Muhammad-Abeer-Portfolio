import { Info } from "lucide-react";

import { cn } from "@/lib/utils";

type SimulationNoticeProps = {
  /** Compact status badges, e.g. ["Interactive Demo", "Sample Data"]. */
  badges: readonly string[];
  /** Concise disclosure text. */
  text: string;
  className?: string;
};

/**
 * Calm cyan/indigo disclosure banner shared by the AI Automation Playground and
 * MCP Workflow Lab. It replaces amber warning styling for non-warning
 * simulation notices while keeping every limitation visible and accurate.
 * Amber remains reserved for genuine warnings/errors elsewhere in the UI.
 */
export function SimulationNotice({
  badges,
  text,
  className,
}: SimulationNoticeProps) {
  return (
    <div
      role="note"
      className={cn(
        "flex flex-wrap items-start gap-x-3 gap-y-2 rounded-xl border border-cyan-400/20 bg-gradient-to-r from-cyan-500/[0.07] via-[#0a1122]/75 to-indigo-500/[0.09] px-3.5 py-2.5 text-left text-[11px] leading-relaxed text-slate-200/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]",
        className,
      )}
    >
      <span className="flex shrink-0 flex-wrap items-center gap-1.5 pt-px">
        {badges.map((badge, index) => (
          <span key={badge} className="inline-flex items-center gap-1.5">
            {index > 0 ? (
              <span aria-hidden="true" className="text-[10px] text-cyan-300/45">
                |
              </span>
            ) : null}
            <span
              className={cn(
                "inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.08em] uppercase",
                index === 0
                  ? "border-cyan-400/30 bg-cyan-500/10 text-cyan-100"
                  : "border-indigo-400/25 bg-indigo-500/10 text-indigo-100",
              )}
            >
              {badge}
            </span>
          </span>
        ))}
      </span>
      <span className="flex min-w-0 flex-1 basis-60 items-start gap-2">
        <Info
          className="mt-0.5 size-3.5 shrink-0 text-cyan-300"
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1 text-slate-200/90">{text}</span>
      </span>
    </div>
  );
}
