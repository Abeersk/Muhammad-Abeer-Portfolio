"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

type UseInViewOptions = {
  /** IntersectionObserver threshold. */
  threshold?: number;
  /** Stop observing after the element first enters the viewport. */
  once?: boolean;
  /** When false the observer is not attached. */
  enabled?: boolean;
};

/**
 * Observes an element and reports whether it is currently intersecting.
 * Falls back to visible when IntersectionObserver is unavailable so content
 * is never permanently hidden.
 */
export function useInView<T extends Element>({
  threshold = 0.12,
  once = false,
  enabled = true,
}: UseInViewOptions = {}): {
  ref: RefObject<T | null>;
  inView: boolean;
} {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element) return;

    if (typeof IntersectionObserver === "undefined") {
      // Fallback outside callback to satisfy the effect setState rule.
      const timer = setTimeout(() => setInView(true), 0);
      return () => clearTimeout(timer);
    }

    let hasEntered = false;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (once) {
          if (entry.isIntersecting && !hasEntered) {
            hasEntered = true;
            setInView(true);
            observer.unobserve(entry.target);
          }
          return;
        }

        setInView(entry.isIntersecting);
      },
      { threshold },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [enabled, once, threshold]);

  return { ref, inView };
}
