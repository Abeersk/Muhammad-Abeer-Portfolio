"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";

import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: ReactNode;
  /** Stagger delay in milliseconds, capped by callers (reference max 180 ms). */
  delay?: number;
  className?: string;
};

type RevealPhase = "initial" | "hidden" | "visible";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Fade/rise reveal on first view (reference threshold 0.12, 0.55 s).
 * Content is server-rendered visible: elements are only hidden after an
 * observer confirms they are below the fold, so no-JS/SEO stays accessible.
 * Reduced motion reveals immediately and disables the transition.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<RevealPhase>("initial");
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          setPhase("visible");
          observer.unobserve(entry.target);
          return;
        }

        if (entry.boundingClientRect.top > window.innerHeight) {
          setPhase((previous) =>
            previous === "visible" ? previous : "hidden",
          );
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const hidden = phase === "hidden" && !reducedMotion;
  const cappedDelay = Math.min(Math.max(delay, 0), 180);

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={hidden ? { opacity: 0, y: 16 } : { opacity: 1, y: 0 }}
      transition={
        hidden || reducedMotion
          ? { duration: 0 }
          : { duration: 0.55, ease: EASE, delay: cappedDelay / 1000 }
      }
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
