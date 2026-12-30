"use client";

import { createContext, useContext } from "react";

import type {
  AutomationTabId,
  BusinessContactAttachment,
  BusinessRequirements,
  BusinessRequirementsDraft,
  ContactRoleEnquiry,
  PersonalizedScenario,
} from "@/types/automation";

export type AutomationContextValue = {
  activeTab: AutomationTabId;
  personalized: PersonalizedScenario | null;
  explorerOpen: boolean;
  /** Incremented each time the explorer opens, used to remount its form. */
  explorerSession: number;
  /** Prefill used when the explorer opens; null opens a fresh draft. */
  explorerInitialDraft: BusinessRequirementsDraft | null;
  contactAttachment: BusinessContactAttachment | null;
  /** Latest "Discuss a Role" message offer from the résumé dialog. */
  roleEnquiry: ContactRoleEnquiry | null;
  /** Incremented whenever requirements are sent to the contact section. */
  highlightToken: number;
  selectTab: (tab: AutomationTabId) => void;
  removePersonalized: () => void;
  openExplorer: () => void;
  closeExplorer: () => void;
  applyRequirements: (requirements: BusinessRequirements) => void;
  discussBusiness: () => void;
  discussRole: () => void;
  removeContactAttachment: () => void;
};

/**
 * Shared context object, kept in its own module so the provider, the explorer
 * modal, the playground, and the contact bridge never form an import cycle.
 */
export const AutomationContext = createContext<AutomationContextValue | null>(
  null,
);

/** Required hook for playground components rendered inside the provider. */
export function useAutomation(): AutomationContextValue {
  const context = useContext(AutomationContext);
  if (!context) {
    throw new Error("useAutomation must be used within AutomationProvider");
  }
  return context;
}

/**
 * Optional hook for the existing Contact components so they keep working
 * standalone (e.g. direct visits or isolated tests without the provider).
 */
export function useAutomationOptional(): AutomationContextValue | null {
  return useContext(AutomationContext);
}
