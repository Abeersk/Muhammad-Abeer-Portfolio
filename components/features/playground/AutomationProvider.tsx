"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { contactRoleEnquiryMessage } from "@/data/contact";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import {
  buildBusinessContactAttachment,
  buildBusinessRecommendation,
  buildPersonalizedScenario,
  draftFromRequirements,
} from "@/lib/business-recommendations";
import type {
  AutomationTabId,
  BusinessContactAttachment,
  BusinessRequirements,
  BusinessRequirementsDraft,
  ContactRoleEnquiry,
  PersonalizedScenario,
} from "@/types/automation";

import { AutomationContext, type AutomationContextValue } from "./automation-context";
import { BusinessSolutionsModal } from "./BusinessSolutionsModal";

/**
 * Temporary, session-only state shared by the AI Automation Playground, the
 * Business Solutions Explorer, and the existing Contact section.
 *
 * - Holds at most one personalized scenario; updating requirements replaces
 *   it in place and bumps the revision so the preview replays.
 * - Keeps business requirements in React state only: no localStorage, no
 *   cookies, no network calls. A refresh clears everything.
 * - Owns the single Business Solutions Explorer dialog so the playground tab,
 *   discovery CTA, personalized actions, and contact summary "Edit" action all
 *   open the same accessible instance.
 */
export function AutomationProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<AutomationTabId>("email");
  const [personalized, setPersonalized] = useState<PersonalizedScenario | null>(
    null,
  );
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [explorerSession, setExplorerSession] = useState(0);
  const [explorerInitialDraft, setExplorerInitialDraft] =
    useState<BusinessRequirementsDraft | null>(null);
  const [contactAttachment, setContactAttachmentState] =
    useState<BusinessContactAttachment | null>(null);
  const [roleEnquiry, setRoleEnquiry] = useState<ContactRoleEnquiry | null>(
    null,
  );
  const [highlightToken, setHighlightToken] = useState(0);

  const reducedMotion = usePrefersReducedMotion();
  const reducedRef = useRef(reducedMotion);
  const personalizedRef = useRef<PersonalizedScenario | null>(null);
  const contactAttachmentRef = useRef<BusinessContactAttachment | null>(null);
  const revisionRef = useRef(0);
  const roleRevisionRef = useRef(0);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Element that opened the explorer, so focus can return to it on close.
  const explorerOpenerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  // Cancel any pending post-close scroll/focus on unmount.
  useEffect(
    () => () => {
      if (scrollTimerRef.current !== null) {
        clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = null;
      }
    },
    [],
  );

  const scheduleScroll = useCallback(
    (targetId: string, focusSelector: string, delay: number) => {
      if (scrollTimerRef.current !== null) {
        clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = setTimeout(() => {
        scrollTimerRef.current = null;
        const target = document.getElementById(targetId);
        if (target && typeof target.scrollIntoView === "function") {
          target.scrollIntoView({
            behavior: reducedRef.current ? "auto" : "smooth",
            block: "start",
          });
        }
        const focusTarget = document.querySelector<HTMLElement>(focusSelector);
        if (focusTarget && typeof focusTarget.focus === "function") {
          focusTarget.focus({ preventScroll: true });
        }
      }, delay);
    },
    [],
  );

  const selectTab = useCallback((tab: AutomationTabId) => {
    if (tab === "personalized" && !personalizedRef.current) return;
    setActiveTab(tab);
  }, []);

  const removePersonalized = useCallback(() => {
    personalizedRef.current = null;
    setPersonalized(null);
    setActiveTab((previous) => (previous === "personalized" ? "email" : previous));
  }, []);

  const openExplorer = useCallback(() => {
    const active = document.activeElement;
    explorerOpenerRef.current =
      active instanceof HTMLElement && active !== document.body ? active : null;
    const existing =
      contactAttachmentRef.current?.requirements ??
      personalizedRef.current?.requirements ??
      null;
    setExplorerInitialDraft(existing ? draftFromRequirements(existing) : null);
    setExplorerSession((session) => session + 1);
    setExplorerOpen(true);
  }, []);

  const closeExplorer = useCallback(() => {
    setExplorerOpen(false);
  }, []);

  const applyRequirements = useCallback(
    (requirements: BusinessRequirements) => {
      revisionRef.current += 1;
      const recommendation = buildBusinessRecommendation(requirements);
      const nextPersonalized = buildPersonalizedScenario(
        requirements,
        recommendation,
        revisionRef.current,
      );

      personalizedRef.current = nextPersonalized;
      setPersonalized(nextPersonalized);
      setActiveTab("personalized");

      // If requirements were already transferred to the contact section,
      // keep the summary and suggested message in sync with the new choices.
      if (contactAttachmentRef.current) {
        const nextAttachment = buildBusinessContactAttachment(
          requirements,
          recommendation,
        );
        contactAttachmentRef.current = nextAttachment;
        setContactAttachmentState(nextAttachment);
      }

      setExplorerOpen(false);
      scheduleScroll(
        "automation-playground",
        "#automation-playground-heading",
        180,
      );
    },
    [scheduleScroll],
  );

  const discussBusiness = useCallback(() => {
    const current = personalizedRef.current;
    if (!current) return;
    const attachment = buildBusinessContactAttachment(
      current.requirements,
      current.recommendation,
    );
    contactAttachmentRef.current = attachment;
    setContactAttachmentState(attachment);
    setHighlightToken((token) => token + 1);
    scheduleScroll("contact", "#contact-heading", 80);
  }, [scheduleScroll]);

  const discussRole = useCallback(() => {
    roleRevisionRef.current += 1;
    setRoleEnquiry({
      id: roleRevisionRef.current,
      message: contactRoleEnquiryMessage,
    });
    setHighlightToken((token) => token + 1);
    // Wait for the résumé dialog's 300ms close animation (and its focus
    // restoration) to finish before moving scroll and focus to Contact.
    scheduleScroll("contact", "#contact-heading", 420);
  }, [scheduleScroll]);

  const removeContactAttachment = useCallback(() => {
    contactAttachmentRef.current = null;
    setContactAttachmentState(null);
  }, []);

  const value = useMemo<AutomationContextValue>(
    () => ({
      activeTab,
      personalized,
      explorerOpen,
      explorerSession,
      explorerInitialDraft,
      contactAttachment,
      roleEnquiry,
      highlightToken,
      selectTab,
      removePersonalized,
      openExplorer,
      closeExplorer,
      applyRequirements,
      discussBusiness,
      discussRole,
      removeContactAttachment,
    }),
    [
      activeTab,
      personalized,
      explorerOpen,
      explorerSession,
      explorerInitialDraft,
      contactAttachment,
      roleEnquiry,
      highlightToken,
      selectTab,
      removePersonalized,
      openExplorer,
      closeExplorer,
      applyRequirements,
      discussBusiness,
      discussRole,
      removeContactAttachment,
    ],
  );

  return (
    <AutomationContext.Provider value={value}>
      {children}
      <BusinessSolutionsModal returnFocusRef={explorerOpenerRef} />
    </AutomationContext.Provider>
  );
}
