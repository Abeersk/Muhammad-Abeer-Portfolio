import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AutomationPlayground } from "@/components/features/playground/AutomationPlayground";
import { AutomationProvider } from "@/components/features/playground/AutomationProvider";
import { BusinessDiscovery } from "@/components/features/playground/BusinessDiscovery";
import { businessExplorerCopy } from "@/data/business-solutions";
import {
  automationPlaygroundCopy,
  standardScenarios,
} from "@/data/automation-playground";
import {
  buildBusinessRecommendation,
  buildBusinessRequirements,
  buildPersonalizedScenario,
} from "@/lib/business-recommendations";

const copy = automationPlaygroundCopy;
const explorer = businessExplorerCopy;

function stubMatchMedia(reduced: boolean) {
  const matchMedia = vi.fn((query: string) => ({
    matches: query.includes("prefers-reduced-motion") ? reduced : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => true),
  }));
  vi.stubGlobal("matchMedia", matchMedia);
}

/** IntersectionObserver that stays quiet until the test emits entries. */
type ObserverRecord = {
  callback: IntersectionObserverCallback;
  targets: Set<Element>;
};
let observerRecords: ObserverRecord[] = [];

class QuietIntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin = "";
  readonly thresholds: readonly number[] = [];
  private readonly record: ObserverRecord;

  constructor(callback: IntersectionObserverCallback) {
    this.record = { callback, targets: new Set() };
    observerRecords.push(this.record);
  }

  observe = (target: Element) => {
    this.record.targets.add(target);
  };
  unobserve = (target: Element) => {
    this.record.targets.delete(target);
  };
  disconnect = () => {
    this.record.targets.clear();
  };
  takeRecords = (): IntersectionObserverEntry[] => [];
}

function emitIntersection(trueFor: (target: Element) => boolean = () => true) {
  act(() => {
    for (const record of [...observerRecords]) {
      for (const target of [...record.targets]) {
        if (!trueFor(target)) continue;
        record.callback(
          [
            {
              isIntersecting: true,
              target,
              boundingClientRect: { top: 0 },
            } as unknown as IntersectionObserverEntry,
          ],
          {} as IntersectionObserver,
        );
      }
    }
  });
}

function renderPlayground() {
  return render(
    <AutomationProvider>
      <BusinessDiscovery />
      <AutomationPlayground />
    </AutomationProvider>,
  );
}

function activePanel(): HTMLElement {
  const panel = document.querySelector<HTMLElement>('[role="tabpanel"]');
  if (!panel) throw new Error("Expected a scenario tabpanel");
  return panel;
}

function stageStatus(): string | null {
  return (
    activePanel()
      .querySelector<HTMLElement>("[data-playground-status]")
      ?.getAttribute("data-playground-status") ?? null
  );
}

function openExplorer(user: ReturnType<typeof userEvent.setup>) {
  return user.click(screen.getByRole("button", { name: copy.businessTabLabel }));
}

function radio(name: string) {
  return screen.getByRole("radio", { name: new RegExp(name) });
}

function checkbox(name: string) {
  return screen.getByRole("checkbox", { name: new RegExp(name) });
}

function businessNameInput() {
  return screen.getByLabelText(/Business name/);
}

async function goToChallenges(user: ReturnType<typeof userEvent.setup>) {
  await user.click(
    screen.getByRole("button", { name: explorer.nextLabel }),
  );
}

async function goToSolutions(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: explorer.exploreLabel }));
}

function expectNoRawTokens(container: HTMLElement) {
  expect(container.textContent).not.toMatch(/\{[a-zA-Z]+\}/);
}

describe("Business Solutions Explorer", () => {
  beforeEach(() => {
    observerRecords = [];
    vi.stubGlobal("IntersectionObserver", QuietIntersectionObserver);
    stubMatchMedia(true);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("validates step 1, lists all industries and challenges, navigates back with state preserved, and shows practical recommendations with all required sections", async () => {
    const user = userEvent.setup();
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem");
    const getItemSpy = vi.spyOn(Storage.prototype, "getItem");
    renderPlayground();

    await openExplorer(user);

    const dialog = await screen.findByRole("dialog", { name: explorer.heading });
    expect(dialog).toHaveAccessibleDescription(explorer.subtitle);
    expect(within(dialog).getByText(explorer.eyebrow)).toBeInTheDocument();
    expect(within(dialog).getByText(explorer.subtitle)).toBeInTheDocument();

    // Step indicator shows Business as current.
    const steps = within(dialog).getByRole("list", {
      name: explorer.stepIndicatorLabel,
    });
    expect(within(steps).getAllByRole("listitem")).toHaveLength(3);
    expect(within(steps).getAllByRole("listitem")[0]).toHaveAttribute(
      "aria-current",
      "step",
    );

    // Step 1: 11 industries, 10 predefined plus Other / Custom Business.
    expect(within(dialog).getAllByRole("radio")).toHaveLength(11);
    const industries = [
      "E-commerce & Retail",
      "Real Estate",
      "Education & Training",
      "Healthcare Administration",
      "Restaurants & Hospitality",
      "Manufacturing & Supply Chain",
      "Agriculture",
      "Software & Digital Agencies",
      "Professional Services",
      "Startups & Small Businesses",
      "Other / Custom Business",
    ];
    for (const label of industries) {
      expect(radio(label)).toBeInTheDocument();
    }
    expect(within(dialog).getByText(explorer.noBusinessNote)).toBeInTheDocument();
    expect(businessNameInput()).toHaveValue("");

    // Continuing without an industry shows an accessible error and stays on step 1.
    await goToChallenges(user);
    expect(
      within(dialog).getByRole("alert").textContent,
    ).toBe(explorer.industryRequiredError);
    expect(radio("E-commerce & Retail")).toBeInTheDocument();
    expect(radio("E-commerce & Retail").closest("fieldset")).toHaveAttribute(
      "aria-describedby",
      "explorer-industry-error",
    );

    // Selecting Other requires a custom industry description.
    await user.click(radio("Other / Custom Business"));
    const customInput = within(dialog).getByLabelText(
      /Tell me about your industry or project/,
    );
    expect(customInput).toBeInTheDocument();
    await goToChallenges(user);
    expect(within(dialog).getByRole("alert").textContent).toBe(
      explorer.customIndustryRequiredError,
    );
    expect(customInput).toHaveAttribute("aria-invalid", "true");

    // Switching back to a predefined industry hides the custom field and clears errors.
    await user.click(radio("E-commerce & Retail"));
    expect(
      within(dialog).queryByLabelText(/Tell me about your industry or project/),
    ).not.toBeInTheDocument();
    expect(within(dialog).queryByRole("alert")).not.toBeInTheDocument();

    const businessName = "Northstar Outdoor Co.";
    await user.type(businessNameInput(), businessName);
    await goToChallenges(user);

    // Step 2: 14 challenge cards, all present for any industry.
    expect(
      within(dialog).getByRole("heading", {
        name: explorer.steps.challenges,
      }),
    ).toBeInTheDocument();
    expect(within(dialog).getAllByRole("checkbox")).toHaveLength(14);
    const challengeLabels = [
      "Repetitive Manual Tasks",
      "Customer Support",
      "Lead Generation & Qualification",
      "Appointment Scheduling",
      "Email & Communication Management",
      "Inventory Management",
      "Order Processing",
      "Document Processing",
      "Knowledge Management",
      "Reporting & Analytics",
      "Data Entry & Synchronization",
      "CRM & Existing Software Integration",
      "Internal Team Productivity",
      "Custom Business Challenges",
    ];
    for (const label of challengeLabels) {
      expect(checkbox(label)).toBeInTheDocument();
    }
    expect(within(dialog).getByText(businessName)).toBeInTheDocument();
    expect(within(dialog).getByText("E-commerce & Retail")).toBeInTheDocument();

    // Exploring with no challenges is blocked with an error.
    await goToSolutions(user);
    expect(within(dialog).getByRole("alert").textContent).toBe(
      explorer.challengeRequiredError,
    );

    const details =
      "Support questions arrive by email and social media; order changes are copied into a spreadsheet.";
    await user.click(checkbox("Customer Support"));
    await user.click(checkbox("Order Processing"));
    await user.type(
      within(dialog).getByLabelText(/Describe your current workflow/),
      details,
    );
    expect(within(dialog).getByText("2 selected")).toBeInTheDocument();

    await goToSolutions(user);

    // Step 3: recommendations from the local rule engine.
    expect(
      within(dialog).getByRole("heading", {
        name: explorer.steps.solutions,
      }),
    ).toBeInTheDocument();
    const requirements = buildBusinessRequirements({
      industryId: "ecommerce",
      customIndustry: "",
      businessName,
      challengeIds: ["customer-support", "order-processing"],
      details,
    });
    if (!requirements) throw new Error("Expected valid requirements");
    const recommendation = buildBusinessRecommendation(requirements);
    expect(recommendation.mode).toBe("recommendation");

    expect(within(dialog).getByText(recommendation.solutionTitle)).toBeInTheDocument();
    expect(within(dialog).getByText(recommendation.summary)).toBeInTheDocument();
    expect(within(dialog).getByText(businessName)).toBeInTheDocument();
    expect(within(dialog).getByText("E-commerce & Retail")).toBeInTheDocument();
    expect(within(dialog).getByRole("heading", { name: /Proposed workflow/ })).toBeInTheDocument();

    // Selected challenges are listed in the summary chips.
    const selectedChips = within(dialog).getByRole("list", {
      name: "Selected challenges",
    });
    expect(selectedChips).toHaveTextContent("Customer Support");
    expect(selectedChips).toHaveTextContent("Order Processing");

    // Every solution card explains problem, mechanism, automation, approvals, benefits and tech.
    const cards = within(dialog).getAllByRole("article");
    expect(cards).toHaveLength(recommendation.solutions.length);
    recommendation.solutions.forEach((solution, index) => {
      const card = cards[index];
      expect(card).toHaveTextContent(solution.title);
      expect(card).toHaveTextContent(solution.problem);
      expect(card).toHaveTextContent(solution.howItWorks);
      expect(card).toHaveTextContent(explorer.solutionProblemLabel);
      expect(card).toHaveTextContent(explorer.solutionHowLabel);
      expect(card).toHaveTextContent(explorer.solutionAutomatedLabel);
      expect(card).toHaveTextContent(explorer.solutionApprovalLabel);
      expect(card).toHaveTextContent(explorer.solutionBenefitsLabel);
      expect(card).toHaveTextContent(explorer.solutionTechLabel);
      for (const item of [
        ...solution.automated,
        ...solution.humanApproval,
        ...solution.benefits,
        ...solution.technologies,
      ]) {
        expect(card).toHaveTextContent(item);
      }
    });
    expect(within(dialog).getByText(explorer.noAiNote)).toBeInTheDocument();

    // Proposed workflow is capped and has no raw template tokens.
    const workflowHeading = within(dialog).getByRole("heading", {
      name: /Proposed workflow/,
    });
    const workflowList = workflowHeading.parentElement?.querySelector("ol");
    expect(workflowList).not.toBeNull();
    const workflowItems = within(workflowList as HTMLElement).getAllByRole(
      "listitem",
    );
    expect(workflowItems.length).toBeGreaterThanOrEqual(3);
    expect(workflowItems.length).toBeLessThanOrEqual(5);
    recommendation.workflow.forEach((step, index) => {
      expect(workflowItems[index]).toHaveTextContent(step.label);
    });
    expectNoRawTokens(dialog);

    // Back/Edit navigation preserves selections and text.
    await user.click(within(dialog).getByRole("button", { name: explorer.backLabel }));
    expect(checkbox("Customer Support")).toBeChecked();
    expect(checkbox("Order Processing")).toBeChecked();
    expect(
      within(dialog).getByLabelText(/Describe your current workflow/),
    ).toHaveValue(details);

    await user.click(within(dialog).getByRole("button", { name: explorer.backLabel }));
    expect(radio("E-commerce & Retail")).toBeChecked();
    expect(businessNameInput()).toHaveValue(businessName);

    await goToChallenges(user);
    await goToSolutions(user);
    expect(within(dialog).getByText(recommendation.solutionTitle)).toBeInTheDocument();

    // "Edit details" jumps straight back to step 1.
    await user.click(within(dialog).getByRole("button", { name: explorer.editLabel }));
    expect(radio("E-commerce & Retail")).toBeChecked();

    // Nothing was persisted to web storage.
    expect(setItemSpy).not.toHaveBeenCalled();
    expect(getItemSpy).not.toHaveBeenCalled();
  }, 20_000);

  it("creates one temporary personalized tab, auto-runs it, preserves it while switching tabs, updates it in place, and removes it", async () => {
    const user = userEvent.setup();
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem");
    const getItemSpy = vi.spyOn(Storage.prototype, "getItem");
    renderPlayground();

    await openExplorer(user);
    const dialog = await screen.findByRole("dialog", { name: explorer.heading });

    const businessName = "Northstar Outdoor Co.";
    const details =
      "Order status questions and returns arrive by email and need order lookups.";
    await user.click(radio("E-commerce & Retail"));
    await user.type(businessNameInput(), businessName);
    await goToChallenges(user);
    await user.click(checkbox("Customer Support"));
    await user.click(checkbox("Order Processing"));
    await user.type(
      within(dialog).getByLabelText(/Describe your current workflow/),
      details,
    );
    await goToSolutions(user);

    const requirements = buildBusinessRequirements({
      industryId: "ecommerce",
      customIndustry: "",
      businessName,
      challengeIds: ["customer-support", "order-processing"],
      details,
    });
    if (!requirements) throw new Error("Expected valid requirements");
    const recommendation = buildBusinessRecommendation(requirements);
    const expected = buildPersonalizedScenario(requirements, recommendation, 1);

    await user.click(
      within(dialog).getByRole("button", { name: explorer.previewCtaLabel }),
    );

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    const tablist = screen.getByRole("tablist", {
      name: copy.scenarioGroupLabel,
    });
    const tabs = within(tablist).getAllByRole("tab");
    expect(tabs).toHaveLength(standardScenarios.length + 1);

    // With a business name, the tab is labelled after the business.
    expect(expected.tabLabel).toBe(`My ${businessName}`);
    const personalTab = within(tablist).getByRole("tab", {
      name: new RegExp(expected.tabLabel),
    });
    expect(personalTab).toHaveAttribute("aria-selected", "true");
    expect(personalTab.textContent).toContain("Yours");
    expect(personalTab).toHaveAttribute("id", "scenario-tab-personalized");
    expect(personalTab).toHaveAttribute("aria-controls", "automation-stage-panel");

    // Only one personalized tab exists.
    expect(
      within(tablist)
        .getAllByRole("tab")
        .filter((tab) => tab.id === "scenario-tab-personalized"),
    ).toHaveLength(1);

    // Reduced motion: the auto-run completes immediately with the sample result.
    expect(activePanel()).toHaveAttribute("data-personalized", "true");
    expect(activePanel()).toHaveAttribute("data-scenario", "personalized");
    expect(activePanel()).toHaveAttribute(
      "aria-labelledby",
      "scenario-tab-personalized",
    );
    expect(stageStatus()).toBe("complete");
    expect(
      screen.getByRole("heading", { level: 3, name: expected.scenario.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(expected.scenario.description)).toBeInTheDocument();
    expect(activePanel().textContent).toContain(expected.scenario.sampleNotice);
    expect(screen.getAllByText(copy.personalBadge).length).toBeGreaterThan(0);
    expect(screen.getByText(expected.scenario.input.title)).toBeInTheDocument();
    for (const field of expected.scenario.input.fields) {
      expect(activePanel()).toHaveTextContent(field.value);
    }
    const timeline = screen.getByRole("list", { name: copy.timelineLabel });
    const timelineSteps = within(timeline).getAllByRole("listitem");
    expect(timelineSteps).toHaveLength(expected.scenario.steps.length);
    expected.scenario.steps.forEach((step, index) => {
      expect(timelineSteps[index]).toHaveTextContent(step.label);
      expect(timelineSteps[index]).toHaveAttribute("data-step-state", "done");
    });

    const result = screen.getByTestId("playground-result");
    expect(result).toHaveTextContent(expected.scenario.result.title);
    expect(result).toHaveTextContent("Recommended automation architecture");
    expect(result).toHaveTextContent("Example output");
    expect(result).toHaveTextContent("Potential operational improvements");
    expect(result).toHaveTextContent("Human approval checkpoints");
    for (const section of expected.scenario.result.sections) {
      if (section.items) {
        for (const item of section.items) {
          expect(result).toHaveTextContent(item);
        }
      }
      if (section.text) expect(result).toHaveTextContent(section.text);
    }
    expect(result).toHaveTextContent(expected.scenario.result.footer ?? "");

    // Personalized controls are present instead of the standard Run/Reset pair.
    expect(
      screen.getByRole("button", { name: copy.replaySimulationLabel }),
    ).toBeEnabled();
    expect(
      screen.getByRole("button", { name: copy.personalEditLabel }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: copy.personalDiscussLabel }),
    ).toBeInTheDocument();
    expect(screen.getByText(copy.personalDataNote)).toBeInTheDocument();

    // Switching to a standard tab preserves the personalized tab.
    await user.click(screen.getByRole("tab", { name: "Smart Inventory" }));
    expect(activePanel()).toHaveAttribute("data-scenario", "inventory");
    expect(activePanel()).toHaveAttribute("data-personalized", "false");
    expect(stageStatus()).toBe("idle");
    expect(
      within(tablist).getByRole("tab", { name: new RegExp(expected.tabLabel) }),
    ).toHaveAttribute("aria-selected", "false");

    // Returning to the personalized tab replays it and keeps the same data.
    await user.click(
      within(tablist).getByRole("tab", { name: new RegExp(expected.tabLabel) }),
    );
    expect(activePanel()).toHaveAttribute("data-personalized", "true");
    expect(stageStatus()).toBe("complete");
    expect(screen.getByTestId("playground-result")).toHaveTextContent(
      expected.scenario.result.title,
    );

    // Replay Simulation completes immediately under reduced motion.
    await user.click(
      screen.getByRole("button", { name: copy.replaySimulationLabel }),
    );
    expect(stageStatus()).toBe("complete");

    // Edit Requirements reopens the explorer prefilled with the current choices.
    await user.click(
      screen.getByRole("button", { name: copy.personalEditLabel }),
    );
    const editDialog = await screen.findByRole("dialog", {
      name: explorer.heading,
    });
    expect(radio("E-commerce & Retail")).toBeChecked();
    expect(businessNameInput()).toHaveValue(businessName);
    await goToChallenges(user);
    expect(checkbox("Customer Support")).toBeChecked();
    expect(checkbox("Order Processing")).toBeChecked();
    expect(
      within(editDialog).getByLabelText(/Describe your current workflow/),
    ).toHaveValue(details);

    // Update the requirements: clear the optional business name, switch
    // industry, and adjust challenges so the tab label and content change.
    await user.click(within(editDialog).getByRole("button", { name: explorer.backLabel }));
    await user.clear(businessNameInput());
    expect(businessNameInput()).toHaveValue("");
    await user.click(radio("Real Estate"));
    await goToChallenges(user);
    await user.click(checkbox("Order Processing"));
    await user.click(checkbox("Lead Generation & Qualification"));
    expect(
      within(editDialog).getByLabelText(/Describe your current workflow/),
    ).toHaveValue(details);
    await goToSolutions(user);
    await user.click(
      within(editDialog).getByRole("button", { name: explorer.previewCtaLabel }),
    );

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // The single personalized tab is replaced in place; no duplicates appear.
    const updatedTabs = within(tablist).getAllByRole("tab");
    expect(updatedTabs).toHaveLength(standardScenarios.length + 1);
    expect(
      within(tablist).queryByRole("tab", {
        name: new RegExp(expected.tabLabel),
      }),
    ).not.toBeInTheDocument();
    const realEstateTab = within(tablist).getByRole("tab", {
      name: /My Real Estate/,
    });
    expect(realEstateTab).toHaveAttribute("aria-selected", "true");
    expect(activePanel()).toHaveAttribute("data-personalized", "true");
    expect(stageStatus()).toBe("complete");
    expect(screen.getByTestId("playground-result")).toHaveTextContent(
      "Recommended automation architecture",
    );
    expect(activePanel().textContent).toContain(
      "Personalized interactive preview for Real Estate using sample data",
    );

    // Closing the personalized tab removes it (close control lives beside,
    // not inside, the tablist) and returns to Email Automation.
    await user.click(
      screen.getByRole("button", {
        name: copy.personalTabCloseLabel,
      }),
    );
    expect(
      within(tablist).queryByRole("tab", { name: /My Real Estate/ }),
    ).not.toBeInTheDocument();
    expect(within(tablist).getAllByRole("tab")).toHaveLength(
      standardScenarios.length,
    );
    expect(screen.getByRole("tab", { name: "Email Automation" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(activePanel()).toHaveAttribute("data-scenario", "email");

    expect(setItemSpy).not.toHaveBeenCalled();
    expect(getItemSpy).not.toHaveBeenCalled();
  }, 20_000);

  it("supports visitors with no existing business via Other / Custom Business and shows an honest discovery workflow for custom-only problems", async () => {
    const user = userEvent.setup();
    renderPlayground();

    await openExplorer(user);
    const dialog = await screen.findByRole("dialog", { name: explorer.heading });

    const customIndustry = "Community repair café";
    await user.click(radio("Other / Custom Business"));
    await user.type(
      within(dialog).getByLabelText(/Tell me about your industry or project/),
      customIndustry,
    );
    // Business name is optional for visitors without a registered business.
    await goToChallenges(user);
    expect(within(dialog).getByText(customIndustry)).toBeInTheDocument();

    // Choose only the custom challenge.
    await user.click(checkbox("Custom Business Challenges"));
    await goToSolutions(user);

    expect(within(dialog).getByText(explorer.discoveryTitle)).toBeInTheDocument();
    expect(
      within(dialog).getByText(explorer.discoveryDescription),
    ).toBeInTheDocument();
    expect(within(dialog).getByText(explorer.discoveryPreviewTitle)).toBeInTheDocument();
    for (const step of explorer.discoverySteps) {
      expect(within(dialog).getByText(step.title)).toBeInTheDocument();
      expect(within(dialog).getByText(step.description)).toBeInTheDocument();
    }
    expect(within(dialog).getByText(explorer.discoveryPreviewNote)).toBeInTheDocument();
    expect(within(dialog).queryByRole("article")).not.toBeInTheDocument();
    expect(within(dialog).getByText(customIndustry)).toBeInTheDocument();
    expectNoRawTokens(dialog);

    await user.click(
      within(dialog).getByRole("button", { name: explorer.previewCtaLabel }),
    );
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    const personalTab = screen.getByRole("tab", { name: /My Custom Business/ });
    expect(personalTab).toHaveAttribute("aria-selected", "true");
    expect(activePanel()).toHaveAttribute("data-personalized", "true");
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Discovery-first workflow for your business",
      }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("playground-result")).toHaveTextContent(
      "Simulated discovery preview using sample data",
    );
    expect(stageStatus()).toBe("complete");
    expect(activePanel().textContent).toContain(customIndustry);
  }, 20_000);

  it("validates business-name and details length bounds through the shared limits", async () => {
    const user = userEvent.setup();
    renderPlayground();

    await openExplorer(user);
    const dialog = await screen.findByRole("dialog", { name: explorer.heading });
    await user.click(radio("Education & Training"));

    // The inputs cap typing at their maxLength so longer text is truncated.
    const longName = "A".repeat(80);
    await user.type(businessNameInput(), longName);
    expect((businessNameInput() as HTMLInputElement).value).toHaveLength(60);

    await goToChallenges(user);
    await user.click(checkbox("Document Processing"));
    const detailsInput = within(dialog).getByLabelText(
      /Describe your current workflow/,
    ) as HTMLTextAreaElement;
    expect(detailsInput).toHaveAttribute("maxlength", "1200");
  });

  it("closes via Escape and the Close controls, returning focus to the opener", async () => {
    const user = userEvent.setup();
    renderPlayground();
    const opener = screen.getByRole("button", { name: copy.businessTabLabel });

    await user.click(opener);
    const dialog = await screen.findByRole("dialog", { name: explorer.heading });
    expect(within(dialog).getByRole("button", { name: "Close dialog" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(opener).toHaveFocus();

    // Reopen and close with the footer Close button on step 1.
    await user.click(opener);
    const reopened = await screen.findByRole("dialog", { name: explorer.heading });
    await user.click(
      within(reopened).getByRole("button", { name: explorer.closeLabel }),
    );
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // A fresh open starts clean (no stale selections from the previous session).
    await user.click(opener);
    const fresh = await screen.findByRole("dialog", { name: explorer.heading });
    expect(within(fresh).getAllByRole("radio").every((r) => !(r as HTMLInputElement).checked)).toBe(true);
    expect(within(fresh).getByLabelText(/Business name/)).toHaveValue("");
    await user.click(within(fresh).getByRole("button", { name: "Close dialog" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});

describe("Personalized scenario playback", () => {
  beforeEach(() => {
    observerRecords = [];
    vi.useFakeTimers();
    vi.stubGlobal("IntersectionObserver", QuietIntersectionObserver);
    stubMatchMedia(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("auto-selects and auto-runs the personalized tab, then completes after the visible step cadence", () => {
    renderPlayground();

    fireEvent.click(screen.getByRole("button", { name: copy.businessTabLabel }));
    const dialog = screen.getByRole("dialog", { name: explorer.heading });
    fireEvent.click(within(dialog).getByRole("radio", { name: /E-commerce & Retail/ }));
    fireEvent.click(
      within(dialog).getByRole("button", { name: explorer.nextLabel }),
    );
    fireEvent.click(
      within(dialog).getByRole("checkbox", { name: /Customer Support/ }),
    );
    fireEvent.click(
      within(dialog).getByRole("button", { name: explorer.exploreLabel }),
    );
    fireEvent.click(
      within(dialog).getByRole("button", { name: explorer.previewCtaLabel }),
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /My E-commerce/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(activePanel()).toHaveAttribute("data-personalized", "true");
    expect(stageStatus()).toBe("running");

    // The provider's post-preview scroll timer and any exit scheduling settle.
    act(() => {
      vi.advanceTimersByTime(200);
    });
    // Off-screen personalization is still "running" but schedules nothing until visible.
    expect(stageStatus()).toBe("running");

    emitIntersection(
      (target) => target.getAttribute("role") === "tabpanel",
    );
    expect(stageStatus()).toBe("running");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "20");

    const stepMs = 900;
    act(() => {
      vi.advanceTimersByTime(stepMs);
    });
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
    act(() => {
      vi.advanceTimersByTime(stepMs * 4);
    });
    expect(stageStatus()).toBe("complete");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");

    // Switching tabs unmounts the running personalized stage cleanly.
    fireEvent.click(screen.getByRole("tab", { name: "Smart Inventory" }));
    expect(activePanel()).toHaveAttribute("data-scenario", "inventory");
    expect(stageStatus()).toBe("idle");
  });
});
