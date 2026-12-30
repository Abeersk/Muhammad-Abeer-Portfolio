"use client";

import { useDocumentVisibility } from "@/hooks/use-document-visibility";
import { useInView } from "@/hooks/use-in-view";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

import styles from "./hero-backdrop.module.css";

/**
 * Hero ambient backdrop from reference.html lines 473-477.
 * Data streams and blurred blobs pause when the hero leaves the viewport,
 * when the tab is hidden, or under reduced motion (streams disabled).
 */
export function HeroBackdrop() {
  const reducedMotion = usePrefersReducedMotion();
  const hidden = useDocumentVisibility();
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.01 });
  const paused = reducedMotion || hidden || !inView;

  return (
    <div ref={ref} className={styles.backdrop} aria-hidden="true">
      <svg
        id="hero-streams"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        className={cn(styles.streams, paused && styles.paused)}
      >
        <g fill="none" strokeWidth="1.2">
          <path
            d="M-80 150 C280 40 260 460 650 360 S1050 180 1270 350"
            stroke="#433a83"
            opacity=".55"
          />
          <path
            className={styles.streamPath}
            d="M-80 150 C280 40 260 460 650 360 S1050 180 1270 350"
            stroke="#a78bfa"
          />
          <path
            d="M-70 680 C340 740 380 310 720 500 S1070 620 1300 490"
            stroke="#22516f"
            opacity=".55"
          />
          <path
            className={styles.streamPath}
            style={{ animationDelay: "-4s" }}
            d="M-70 680 C340 740 380 310 720 500 S1070 620 1300 490"
            stroke="#22d3ee"
          />
        </g>
      </svg>
      <div className={cn(styles.blob, styles.blobTop)} />
      <div className={cn(styles.blob, styles.blobBottom)} />
    </div>
  );
}
