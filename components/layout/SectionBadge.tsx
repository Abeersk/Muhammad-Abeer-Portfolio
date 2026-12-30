import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type SectionBadgeProps = {
  icon: LucideIcon;
  children: ReactNode;
  /** Indigo is the default section badge; emerald is used by the MCP Lab. */
  tone?: "indigo" | "emerald";
  className?: string;
};

/**
 * Mono uppercase section label pill from reference.html, e.g.
 * `ABOUT_ME`, `SERVICES_&_CAPABILITIES`, `INTERACTIVE_SIMULATION`.
 */
export function SectionBadge({
  icon: Icon,
  children,
  tone = "indigo",
  className,
}: SectionBadgeProps) {
  return (
    <div
      className={cn(
        "glass-card inline-flex items-center gap-2 rounded-md px-3 py-1 font-mono text-xs",
        tone === "emerald" ? "text-emerald-400" : "text-indigo-400",
        className,
      )}
    >
      <Icon className="size-3 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
