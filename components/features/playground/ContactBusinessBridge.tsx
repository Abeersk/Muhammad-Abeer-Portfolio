"use client";

import { useEffect } from "react";

import { useAutomationOptional } from "./automation-context";

/** Duration of the brief focus highlight on the contact card. */
export const CONTACT_HIGHLIGHT_MS = 1900;

/**
 * Applies a brief highlight ring to the existing Contact card whenever the
 * visitor chooses "Discuss My Business". Renders nothing; direct Contact
 * visits (no provider or no highlight event) leave the section untouched.
 */
export function ContactBusinessBridge() {
  const automation = useAutomationOptional();
  const token = automation?.highlightToken ?? 0;

  useEffect(() => {
    if (token <= 0) return;
    const card = document.querySelector<HTMLElement>("[data-contact-card]");
    if (!card) return;

    card.classList.remove("contact-card-highlight");
    // Restart the CSS animation when the visitor returns to Contact again.
    void card.offsetWidth;
    card.classList.add("contact-card-highlight");

    const timer = setTimeout(() => {
      card.classList.remove("contact-card-highlight");
    }, CONTACT_HIGHLIGHT_MS);

    return () => {
      clearTimeout(timer);
      card.classList.remove("contact-card-highlight");
    };
  }, [token]);

  return null;
}
