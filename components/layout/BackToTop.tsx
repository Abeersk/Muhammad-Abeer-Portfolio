"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Back-to-top control from reference.html line 1417.
 * Appears after 400px of scroll; smooth scrolling is disabled when the user
 * prefers reduced motion.
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    let frame: number | null = null;

    function update() {
      frame = null;
      const next = window.scrollY > 400;
      setVisible((previous) => (previous === next ? previous : next));
    }

    function schedule() {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  function handleClick() {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }

  return (
    <button
      id="back-to-top"
      type="button"
      onClick={handleClick}
      className={cn(
        "glass-card fixed bottom-6 left-6 z-40 flex size-10 items-center justify-center rounded-xl text-gray-300 shadow-2xl transition-all duration-300 hover:text-white",
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0",
      )}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <ArrowUp className="size-3.5" aria-hidden="true" />
    </button>
  );
}
