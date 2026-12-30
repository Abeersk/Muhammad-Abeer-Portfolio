import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { cn } from "@/lib/utils";

type SectionProps = Omit<ComponentPropsWithoutRef<"section">, "children"> & {
  children: ReactNode;
  /** `alt` uses the reference #050811 alternate section background. */
  tone?: "default" | "alt";
  /** Reference sections are separated by a subtle top border. */
  bordered?: boolean;
};

/**
 * Section rhythm from reference.html: relative py-20, optional top border,
 * and alternating #070a14 / #050811 backgrounds.
 */
export function Section({
  tone = "default",
  bordered = true,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        "relative py-20",
        bordered && "border-t border-gray-800/60",
        tone === "alt" && "bg-brand-panel",
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}
