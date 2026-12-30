"use client";

import { useEffect, useState } from "react";

/**
 * Scroll-spy for in-page navigation. Returns the href (`#section`) of the
 * section currently at the top of the viewport (accounting for the 80px fixed
 * header). Uses a passive rAF-throttled scroll listener so it stays cheap.
 */
export function useActiveSection(hrefs: readonly `#${string}`[]): `#${string}` {
  const [active, setActive] = useState<`#${string}`>(hrefs[0] ?? "#hero");

  useEffect(() => {
    if (hrefs.length === 0) return;

    let frame: number | null = null;

    function compute() {
      frame = null;
      const marker = 120;
      let current = hrefs[0] ?? "#hero";
      // Pick the closest target above the marker by document position rather
      // than array order, so nested destinations (e.g. #business-solutions
      // inside #automation-playground) resolve correctly.
      let closestTop = Number.NEGATIVE_INFINITY;

      for (const href of hrefs) {
        const id = href.slice(1);
        const element = document.getElementById(id);
        if (!element) continue;
        const top = element.getBoundingClientRect().top;
        if (top <= marker && top > closestTop) {
          closestTop = top;
          current = href;
        }
      }

      setActive((previous) => (previous === current ? previous : current));
    }

    function schedule() {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(compute);
    }

    compute();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [hrefs]);

  return active;
}
