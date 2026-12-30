"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Reading progress bar from reference.html lines 261-270.
 * The visual fill is aria-hidden; an accessible progressbar reports 0-100 and
 * updates via rAF-throttled passive scroll/resize listeners.
 */
export function ScrollProgress() {
  const fillRef = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame: number | null = null;

    function update() {
      frame = null;
      const scrollHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        scrollHeight > 0
          ? Math.min(1, Math.max(0, window.scrollY / scrollHeight))
          : 0;
      const percent = Math.round(ratio * 100);
      if (fillRef.current) {
        fillRef.current.style.width = `${percent}%`;
      }
      setValue((previous) => (previous === percent ? previous : percent));
    }

    function schedule() {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      id="scroll-progress"
      className="pointer-events-none fixed top-0 left-0 z-[100] h-[3px] w-full"
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <span
        ref={fillRef}
        aria-hidden="true"
        className="block h-full w-0 rounded-r-full bg-[linear-gradient(90deg,#3b82f6,#8b5cf6,#06b6d4)] transition-[width] duration-100 ease-out"
      />
    </div>
  );
}
