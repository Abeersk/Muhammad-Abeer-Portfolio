import {
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AutomationPlayground } from "@/components/features/playground/AutomationPlayground";
import { AutomationProvider } from "@/components/features/playground/AutomationProvider";
import { ContactSection } from "@/components/sections/ContactSection";
import { contactContent } from "@/data/contact";
import { businessExplorerCopy } from "@/data/business-solutions";
import { automationPlaygroundCopy } from "@/data/automation-playground";
import {
  buildBusinessContactAttachment,
  buildBusinessRecommendation,
  buildBusinessRequirements,
  buildContactBusinessContext,
} from "@/lib/business-recommendations";
import type {
  BusinessContactAttachment,
  ChallengeId,
  IndustryId,
} from "@/types/automation";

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

class MockIntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin = "";
  readonly thresholds: readonly number[] = [];
  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
  takeRecords = (): IntersectionObserverEntry[] => [];
}

function mockResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

type RequirementSelections = {
  industryId: IndustryId;
  industryLabel: string;
  businessName: string;
  challengeIds: readonly ChallengeId[];
  details: string;
};

function buildExpectedAttachment(
  selections: RequirementSelections,
): BusinessContactAttachment {
  const requirements = buildBusinessRequirements({
    industryId: selections.industryId,
    customIndustry: "",
    businessName: selections.businessName,
    challengeIds: selections.challengeIds,
    details: selections.details,
  });
  if (!requirements) throw new Error("Expected valid requirements");
  const recommendation = buildBusinessRecommendation(requirements);
  return buildBusinessContactAttachment(requirements, recommendation);
}

function renderIntegrated() {
  return render(
    <AutomationProvider>
      <AutomationPlayground />
      <ContactSection />
    </AutomationProvider>,
  );
}

function messageField() {
  return screen.getByLabelText("Message");
}

async function waitForContactHeadingFocus() {
  await waitFor(
    () => {
      expect(
        screen.getByRole("heading", { level: 2, name: contactContent.title }),
      ).toHaveFocus();
    },
    { timeout: 2000 },
  );
}

async function completeExplorer(
  user: ReturnType<typeof userEvent.setup>,
  input: {
    industryName: string;
    businessName?: string;
    challenges: readonly string[];
    details?: string;
  },
) {
  const dialog = await screen.findByRole("dialog", { name: explorer.heading });
  await user.click(
    within(dialog).getByRole("radio", { name: new RegExp(input.industryName) }),
  );
  if (input.businessName) {
    await user.type(
      within(dialog).getByLabelText(/Business name/),
      input.businessName,
    );
  }
  await user.click(
    within(dialog).getByRole("button", { name: explorer.nextLabel }),
  );
  for (const challenge of input.challenges) {
    await user.click(
      within(dialog).getByRole("checkbox", { name: new RegExp(challenge) }),
    );
  }
  if (input.details) {
    await user.type(
      within(dialog).getByLabelText(/Describe your current workflow/),
      input.details,
    );
  }
  await user.click(
    within(dialog).getByRole("button", { name: explorer.exploreLabel }),
  );
  return dialog;
}

async function previewFromExplorer(
  user: ReturnType<typeof userEvent.setup>,
) {
  const dialog = await screen.findByRole("dialog", { name: explorer.heading });
  await user.click(
    within(dialog).getByRole("button", { name: explorer.previewCtaLabel }),
  );
  await waitFor(() => {
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
}

describe("Contact integration with the personalized playground", () => {
  const fetchMock = vi.fn();
  let scrollIntoViewSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    stubMatchMedia(true);
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    scrollIntoViewSpy = vi.fn();
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      writable: true,
      value: scrollIntoViewSpy,
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    vi.unstubAllGlobals();
  });

  it("shows the original contact form on direct visits before any playground transfer", () => {
    renderIntegrated();

    expect(screen.queryByTestId("business-requirements-summary")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Message")).toHaveValue("");
    expect(screen.getByLabelText("Your Name")).toHaveValue("");
    expect(screen.getByLabelText("Your Email")).toHaveValue("");
    expect(document.querySelector("[data-contact-card]")).not.toHaveClass(
      "contact-card-highlight",
    );
  });

  it("transfers requirements, highlights and scrolls to contact, preserves validation, submits business context, and clears after confirmed success", async () => {
    const user = userEvent.setup();
    renderIntegrated();

    const selections: RequirementSelections = {
      industryId: "ecommerce",
      industryLabel: "E-commerce & Retail",
      businessName: "Northstar Outdoor Co.",
      challengeIds: ["customer-support", "order-processing"],
      details:
        "Support questions arrive by email; orders are checked in a separate dashboard.",
    };
    const expected = buildExpectedAttachment(selections);
    const suggestedMessage = expected.summary.message;

    expect(screen.queryByTestId("business-requirements-summary")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: copy.businessTabLabel }));
    await completeExplorer(user, {
      industryName: selections.industryLabel,
      businessName: selections.businessName,
      challenges: ["Customer Support", "Order Processing"],
      details: selections.details,
    });
    await previewFromExplorer(user);

    // Personalized tab is active and complete under reduced motion.
    expect(screen.getByRole("tab", { name: /My Northstar Outdoor Co\./ })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    await user.click(
      screen.getByRole("button", { name: copy.personalDiscussLabel }),
    );

    const summary = await screen.findByTestId("business-requirements-summary");
    expect(summary).toHaveAccessibleName(explorer.summaryEyebrow);
    expect(summary).toHaveTextContent(explorer.summaryEyebrow);
    expect(summary).toHaveTextContent(explorer.summaryIndustryLabel);
    expect(summary).toHaveTextContent(expected.summary.industry);
    expect(summary).toHaveTextContent(explorer.summaryBusinessLabel);
    expect(summary).toHaveTextContent(expected.summary.businessName);
    expect(summary).toHaveTextContent(explorer.summaryChallengesLabel);
    expect(summary).toHaveTextContent(expected.summary.challenges.join(", "));
    expect(summary).toHaveTextContent(explorer.summarySolutionLabel);
    expect(summary).toHaveTextContent(expected.summary.suggestedSolution);
    expect(summary).toHaveTextContent(explorer.summaryWorkflowLabel);
    expect(summary).toHaveTextContent(expected.summary.proposedWorkflow);
    expect(
      within(summary).getByRole("button", { name: explorer.summaryEditLabel }),
    ).toBeInTheDocument();
    expect(
      within(summary).getByRole("button", { name: explorer.summaryRemoveLabel }),
    ).toBeInTheDocument();

    // The summary card renders above the existing contact form.
    const form = document.getElementById("contact-form");
    expect(form).not.toBeNull();
    expect(
      summary.compareDocumentPosition(form as HTMLElement) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    // The suggested message is prefilled; untouched fields stay empty.
    await waitFor(() => {
      expect(messageField()).toHaveValue(suggestedMessage);
    });
    expect(messageField()).toBeEnabled();
    expect(screen.getByLabelText("Your Name")).toHaveValue("");
    expect(screen.getByLabelText("Your Email")).toHaveValue("");
    expect(screen.getByLabelText("Your Name")).not.toHaveAttribute(
      "aria-invalid",
      "true",
    );

    // Contact card is briefly highlighted and scrolled/focused into view.
    const card = document.querySelector<HTMLElement>("[data-contact-card]");
    expect(card).not.toBeNull();
    await waitFor(() => {
      expect(card).toHaveClass("contact-card-highlight");
    });
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { level: 2, name: contactContent.title }),
      ).toHaveFocus();
    });
    expect(scrollIntoViewSpy).toHaveBeenCalledWith({
      behavior: "auto",
      block: "start",
    });
    expect(scrollIntoViewSpy.mock.contexts).toContain(
      document.getElementById("contact"),
    );
    await waitFor(
      () => {
        expect(card).not.toHaveClass("contact-card-highlight");
      },
      { timeout: 3500 },
    );

    // Existing validation still runs; the prefilled message has no error.
    await user.click(
      screen.getByRole("button", { name: contactContent.form.submitLabel }),
    );
    expect(await screen.findByText("Please enter your name.")).toBeInTheDocument();
    expect(screen.getByText("Please enter your email address.")).toBeInTheDocument();
    expect(screen.queryByText("Please enter a message.")).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Your Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Your Email"), "ada@example.com");

    fetchMock.mockResolvedValueOnce(mockResponse({ ok: true }, 200));
    await user.click(
      screen.getByRole("button", { name: contactContent.form.submitLabel }),
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    const requestInit = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(requestInit.body))).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      message: suggestedMessage,
      website: "",
      business: buildContactBusinessContext(expected),
    });

    // Never auto-submitted; success only after the API confirms acceptance.
    const status = await within(
      document.getElementById("contact-form") as HTMLElement,
    ).findByRole("status");
    expect(status).toHaveTextContent(contactContent.feedback.success);
    expect(screen.getByLabelText("Your Name")).toHaveValue("");
    expect(screen.getByLabelText("Your Email")).toHaveValue("");
    expect(messageField()).toHaveValue("");
    await waitFor(() => {
      expect(screen.queryByTestId("business-requirements-summary")).not.toBeInTheDocument();
    });
    expect(screen.getByRole("tab", { name: /My Northstar Outdoor Co\./ })).toBeInTheDocument();
  }, 30_000);

  it("never overwrites manual entries, offers a non-destructive conflict choice, reopens the prefilled explorer from the summary, and updates the summary in place", async () => {
    const user = userEvent.setup();
    renderIntegrated();

    const manualMessage =
      "I already wrote a detailed message about my own workflow and do not want it replaced.";
    await user.type(screen.getByLabelText("Your Name"), "Grace Hopper");
    await user.type(screen.getByLabelText("Your Email"), "grace@example.com");
    await user.type(messageField(), manualMessage);

    const firstSelections: RequirementSelections = {
      industryId: "ecommerce",
      industryLabel: "E-commerce & Retail",
      businessName: "Harbor Goods",
      challengeIds: ["customer-support"],
      details: "Customer emails arrive all day and replies are written by hand.",
    };
    const firstExpected = buildExpectedAttachment(firstSelections);

    await user.click(screen.getByRole("button", { name: copy.businessTabLabel }));
    await completeExplorer(user, {
      industryName: firstSelections.industryLabel,
      businessName: firstSelections.businessName,
      challenges: ["Customer Support"],
      details: firstSelections.details,
    });
    await previewFromExplorer(user);
    await user.click(
      screen.getByRole("button", { name: copy.personalDiscussLabel }),
    );

    const summary = await screen.findByTestId("business-requirements-summary");
    expect(summary).toHaveTextContent(firstExpected.summary.industry);

    // Manual message, name, and email are untouched.
    expect(messageField()).toHaveValue(manualMessage);
    expect(screen.getByLabelText("Your Name")).toHaveValue("Grace Hopper");
    expect(screen.getByLabelText("Your Email")).toHaveValue("grace@example.com");

    const conflict = await screen.findByRole("group", {
      name: explorer.messageConflictTitle,
    });
    expect(conflict).toHaveTextContent(explorer.messageConflictDescription);
    await user.click(
      within(conflict).getByRole("button", {
        name: explorer.messageConflictKeepLabel,
      }),
    );
    expect(
      screen.queryByRole("group", { name: explorer.messageConflictTitle }),
    ).not.toBeInTheDocument();
    expect(messageField()).toHaveValue(manualMessage);

    // Edit Requirements on the summary opens the explorer prefilled.
    const summaryEdit = within(summary).getByRole("button", {
      name: explorer.summaryEditLabel,
    });
    await user.click(summaryEdit);
    const editDialog = await screen.findByRole("dialog", {
      name: explorer.heading,
    });
    expect(
      within(editDialog).getByRole("radio", { name: /E-commerce & Retail/ }),
    ).toBeChecked();
    expect(within(editDialog).getByLabelText(/Business name/)).toHaveValue(
      firstSelections.businessName,
    );
    await user.click(
      within(editDialog).getByRole("button", { name: explorer.nextLabel }),
    );
    expect(
      within(editDialog).getByRole("checkbox", { name: /Customer Support/ }),
    ).toBeChecked();
    expect(
      within(editDialog).getByLabelText(/Describe your current workflow/),
    ).toHaveValue(firstSelections.details);

    // Change industry and challenge, then preview the update.
    await user.click(
      within(editDialog).getByRole("button", { name: explorer.backLabel }),
    );
    await user.click(
      within(editDialog).getByRole("radio", { name: /Education & Training/ }),
    );
    await user.click(
      within(editDialog).getByRole("button", { name: explorer.nextLabel }),
    );
    await user.click(
      within(editDialog).getByRole("checkbox", { name: /Customer Support/ }),
    );
    await user.click(
      within(editDialog).getByRole("checkbox", { name: /Document Processing/ }),
    );
    await user.click(
      within(editDialog).getByRole("button", { name: explorer.exploreLabel }),
    );
    await previewFromExplorer(user);

    const secondSelections: RequirementSelections = {
      ...firstSelections,
      industryId: "education",
      industryLabel: "Education & Training",
      challengeIds: ["document-processing"],
    };
    const secondExpected = buildExpectedAttachment(secondSelections);
    expect(secondExpected.summary.message).not.toBe(
      firstExpected.summary.message,
    );

    // The summary updates in place; manual fields are still untouched.
    const updatedSummary = await screen.findByTestId(
      "business-requirements-summary",
    );
    expect(updatedSummary).toHaveTextContent("Education & Training");
    expect(updatedSummary).toHaveTextContent("Document Processing");
    expect(updatedSummary).toHaveTextContent(
      secondExpected.summary.suggestedSolution,
    );
    expect(updatedSummary).toHaveTextContent(
      secondExpected.summary.proposedWorkflow,
    );
    expect(updatedSummary).not.toHaveTextContent(
      firstExpected.summary.industry,
    );
    expect(messageField()).toHaveValue(manualMessage);
    expect(screen.getByLabelText("Your Name")).toHaveValue("Grace Hopper");
    expect(screen.getByLabelText("Your Email")).toHaveValue("grace@example.com");

    // Focus returned to the opener when the explorer closed.
    await waitFor(() => {
      expect(summaryEdit).toHaveFocus();
    });

    // A new suggested message re-offers the choice; choosing the suggestion
    // replaces only the message textarea.
    const secondConflict = await screen.findByRole("group", {
      name: explorer.messageConflictTitle,
    });
    await user.click(
      within(secondConflict).getByRole("button", {
        name: explorer.messageConflictReplaceLabel,
      }),
    );
    expect(messageField()).toHaveValue(secondExpected.summary.message);
    expect(
      screen.queryByRole("group", { name: explorer.messageConflictTitle }),
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText("Your Name")).toHaveValue("Grace Hopper");
    expect(screen.getByLabelText("Your Email")).toHaveValue("grace@example.com");

    fetchMock.mockResolvedValueOnce(mockResponse({ ok: true }, 200));
    await user.click(
      screen.getByRole("button", { name: contactContent.form.submitLabel }),
    );
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    const requestInit = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(requestInit.body))).toEqual({
      name: "Grace Hopper",
      email: "grace@example.com",
      message: secondExpected.summary.message,
      website: "",
      business: buildContactBusinessContext(secondExpected),
    });

    await within(
      document.getElementById("contact-form") as HTMLElement,
    ).findByRole("status");
    expect(screen.queryByTestId("business-requirements-summary")).not.toBeInTheDocument();
    expect(messageField()).toHaveValue("");
    expect(screen.getByLabelText("Your Name")).toHaveValue("");
  }, 30_000);

  it("Remove clears only auto-generated content while preserving manual fields, and manual messages survive removal", async () => {
    const user = userEvent.setup();
    renderIntegrated();

    const selections: RequirementSelections = {
      industryId: "ecommerce",
      industryLabel: "E-commerce & Retail",
      businessName: "",
      challengeIds: ["customer-support"],
      details: "Order questions arrive by email.",
    };
    const expected = buildExpectedAttachment(selections);

    await user.click(screen.getByRole("button", { name: copy.businessTabLabel }));
    await completeExplorer(user, {
      industryName: selections.industryLabel,
      challenges: ["Customer Support"],
      details: selections.details,
    });
    await previewFromExplorer(user);
    await user.click(
      screen.getByRole("button", { name: copy.personalDiscussLabel }),
    );

    await waitFor(() => {
      expect(messageField()).toHaveValue(expected.summary.message);
    });
    // Let the brief delayed focus on the contact heading settle before typing.
    await waitForContactHeadingFocus();
    await user.type(screen.getByLabelText("Your Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Your Email"), "ada@example.com");

    const firstSummary = screen.getByTestId("business-requirements-summary");
    await user.click(
      within(firstSummary).getByRole("button", {
        name: explorer.summaryRemoveLabel,
      }),
    );
    expect(screen.queryByTestId("business-requirements-summary")).not.toBeInTheDocument();
    expect(messageField()).toHaveValue("");
    expect(screen.getByLabelText("Your Name")).toHaveValue("Ada Lovelace");
    expect(screen.getByLabelText("Your Email")).toHaveValue("ada@example.com");

    // Choosing Discuss My Business again re-attaches and prefills the empty message.
    await user.click(
      screen.getByRole("button", { name: copy.personalDiscussLabel }),
    );
    const secondSummary = await screen.findByTestId(
      "business-requirements-summary",
    );
    await waitFor(() => {
      expect(messageField()).toHaveValue(expected.summary.message);
    });
    await waitForContactHeadingFocus();

    // Replace the auto-generated message manually, then Remove: manual text stays.
    const manualMessage = "My own updated message that must not be cleared.";
    await user.clear(messageField());
    await user.type(messageField(), manualMessage);
    await user.click(
      within(secondSummary).getByRole("button", {
        name: explorer.summaryRemoveLabel,
      }),
    );
    expect(screen.queryByTestId("business-requirements-summary")).not.toBeInTheDocument();
    expect(messageField()).toHaveValue(manualMessage);
    expect(screen.getByLabelText("Your Name")).toHaveValue("Ada Lovelace");
    expect(screen.getByLabelText("Your Email")).toHaveValue("ada@example.com");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(
      screen.queryByText(contactContent.feedback.success),
    ).not.toBeInTheDocument();
  }, 30_000);
});
