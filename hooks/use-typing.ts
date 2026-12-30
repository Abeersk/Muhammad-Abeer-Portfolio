"use client";

import { useEffect, useState } from "react";

import { useDocumentVisibility } from "@/hooks/use-document-visibility";
import { useInView } from "@/hooks/use-in-view";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";

type UseTypingOptions = {
  phrases: readonly string[];
  typeMs?: number;
  deleteMs?: number;
  holdMs?: number;
  nextMs?: number;
};

type UseTypingResult = {
  containerRef: React.RefObject<HTMLSpanElement | null>;
  text: string;
};

/**
 * Typed role phrases with reference timings (type 75ms, delete 40ms, hold
 * 2000ms, next 350ms). One timeout exists at a time and is cleared on every
 * dependency change/unmount. Pauses when the tab is hidden or the element is
 * off-screen; reduced motion shows the first phrase statically.
 */
export function useTyping({
  phrases,
  typeMs = 75,
  deleteMs = 40,
  holdMs = 2000,
  nextMs = 350,
}: UseTypingOptions): UseTypingResult {
  const reducedMotion = usePrefersReducedMotion();
  const hidden = useDocumentVisibility();
  const { ref: containerRef, inView } = useInView<HTMLSpanElement>({
    threshold: 0.12,
  });

  const [phraseIndex, setPhraseIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (phrases.length === 0 || reducedMotion) return;

    if (hidden || !inView) return;

    const phrase = phrases[phraseIndex % phrases.length] ?? "";

    if (!deleting && text.length < phrase.length) {
      const timer = setTimeout(() => {
        setText(phrase.slice(0, text.length + 1));
      }, typeMs);
      return () => clearTimeout(timer);
    }

    if (!deleting) {
      const timer = setTimeout(() => setDeleting(true), holdMs);
      return () => clearTimeout(timer);
    }

    if (text.length > 0) {
      const timer = setTimeout(() => {
        setText((current) => current.slice(0, -1));
      }, deleteMs);
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      setPhraseIndex((current) => (current + 1) % phrases.length);
      setDeleting(false);
    }, nextMs);
    return () => clearTimeout(timer);
  }, [
    deleteMs,
    deleting,
    hidden,
    holdMs,
    inView,
    nextMs,
    phraseIndex,
    phrases,
    reducedMotion,
    text,
    typeMs,
  ]);

  return {
    containerRef,
    text: reducedMotion ? (phrases[0] ?? "") : text,
  };
}
