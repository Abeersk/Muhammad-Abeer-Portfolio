import { describe, expect, it } from "vitest";

import {
  automationPlaygroundCopy,
} from "@/data/automation-playground";
import {
  businessExplorerCopy,
  challengeById,
  challenges,
  industries,
  industryById,
} from "@/data/business-solutions";
import {
  BUSINESS_LIMITS,
  buildBusinessContactAttachment,
  buildBusinessContactMessage,
  buildBusinessRecommendation,
  buildBusinessRequirements,
  buildContactBusinessContext,
  buildPersonalizedPreview,
  buildPersonalizedScenario,
  buildTabLabel,
  draftFromRequirements,
  emptyBusinessDraft,
  getContextualChallenges,
  isPrimaryChallengeForIndustry,
  lowerFirst,
  renderBusinessTemplate,
  validateBusinessStepOne,
  validateBusinessStepTwo,
} from "@/lib/business-recommendations";
import type {
  BusinessRequirements,
  BusinessRequirementsDraft,
  ChallengeId,
  IndustryId,
} from "@/types/automation";

function makeRequirements(
  industryId: IndustryId,
  challengeIds: readonly ChallengeId[],
  overrides: Partial<BusinessRequirementsDraft> = {},
): BusinessRequirements {
  const requirements = buildBusinessRequirements({
    ...emptyBusinessDraft,
    industryId,
    challengeIds,
    ...overrides,
  });
  if (!requirements) {
    throw new Error(
      `Expected valid requirements for ${industryId} with ${challengeIds.join(", ")}`,
    );
  }
  return requirements;
}

describe("business requirement validation", () => {
  it("requires an industry and reports an error without one", () => {
    const errors = validateBusinessStepOne(emptyBusinessDraft);
    expect(errors).toEqual({
      industryId: businessExplorerCopy.industryRequiredError,
    });
    expect(buildBusinessRequirements(emptyBusinessDraft)).toBeNull();
  });

  it("requires a custom industry description only for Other / Custom Business", () => {
    const otherEmpty = {
      ...emptyBusinessDraft,
      industryId: "other" as const,
      customIndustry: "   ",
    };
    expect(validateBusinessStepOne(otherEmpty)).toEqual({
      customIndustry: businessExplorerCopy.customIndustryRequiredError,
    });

    const otherShort = { ...otherEmpty, customIndustry: "x" };
    expect(validateBusinessStepOne(otherShort)).toHaveProperty(
      "customIndustry",
    );

    const otherValid = {
      ...otherEmpty,
      customIndustry: "  Community repair café  ",
    };
    expect(validateBusinessStepOne(otherValid)).toEqual({});

    const ecommerce = {
      ...emptyBusinessDraft,
      industryId: "ecommerce" as const,
      customIndustry: "",
    };
    expect(validateBusinessStepOne(ecommerce)).toEqual({});
  });

  it("enforces business name and details length limits", () => {
    const longName = {
      ...emptyBusinessDraft,
      industryId: "ecommerce" as const,
      businessName: "a".repeat(BUSINESS_LIMITS.businessNameMax + 1),
    };
    expect(validateBusinessStepOne(longName).businessName).toContain("60");

    expect(validateBusinessStepTwo(emptyBusinessDraft)).toEqual({
      challengeIds: businessExplorerCopy.challengeRequiredError,
    });

    const longDetails = {
      ...emptyBusinessDraft,
      industryId: "ecommerce" as const,
      challengeIds: ["custom-challenge" as const],
      details: "a".repeat(BUSINESS_LIMITS.detailsMax + 1),
    };
    expect(validateBusinessStepTwo(longDetails).details).toContain("1200");
    expect(buildBusinessRequirements(longDetails)).toBeNull();
  });

  it("normalizes valid drafts: trims, dedupes, and resolves labels", () => {
    const requirements = buildBusinessRequirements({
      industryId: "ecommerce",
      customIndustry: "",
      businessName: "  Northstar Outdoor Co.  ",
      challengeIds: [
        "order-processing",
        "customer-support",
        "order-processing",
      ],
      details: "  Enquiries arrive by email and social media.  ",
    });

    expect(requirements).toEqual({
      industryId: "ecommerce",
      industryLabel: "E-commerce & Retail",
      businessName: "Northstar Outdoor Co.",
      challengeIds: ["order-processing", "customer-support"],
      challengeLabels: ["Order Processing", "Customer Support"],
      details: "Enquiries arrive by email and social media.",
    });

    const custom = buildBusinessRequirements({
      industryId: "other",
      customIndustry: "  Community repair café ",
      businessName: "",
      challengeIds: ["custom-challenge"],
      details: "",
    });
    expect(custom?.industryLabel).toBe("Community repair café");

    // Unknown challenge ids are ignored; an unknown-only selection is invalid.
    const withUnknown = buildBusinessRequirements({
      industryId: "ecommerce",
      customIndustry: "",
      businessName: "",
      challengeIds: ["not-a-challenge" as ChallengeId],
      details: "",
    });
    expect(withUnknown).toBeNull();
  });

  it("round-trips requirements back into an editable draft", () => {
    const custom = makeRequirements("other", ["repetitive-tasks"], {
      customIndustry: "Research lab",
      businessName: "Lab Ops",
      details: "Sample requests arrive by email.",
    });
    expect(draftFromRequirements(custom)).toEqual({
      industryId: "other",
      customIndustry: "Research lab",
      businessName: "Lab Ops",
      challengeIds: ["repetitive-tasks"],
      details: "Sample requests arrive by email.",
    });

    const ecommerce = makeRequirements("ecommerce", ["customer-support"]);
    expect(draftFromRequirements(ecommerce)).toEqual({
      industryId: "ecommerce",
      customIndustry: "",
      businessName: "",
      challengeIds: ["customer-support"],
      details: "",
    });
  });
});

describe("contextual challenge ordering", () => {
  it("lists every challenge with industry-common ones first", () => {
    for (const industry of industries) {
      const ordered = getContextualChallenges(industry.id);
      expect(ordered).toHaveLength(challenges.length);
      expect(new Set(ordered.map((item) => item.id)).size).toBe(
        challenges.length,
      );

      const primary = industry.primaryChallengeIds;
      expect(ordered.slice(0, primary.length).map((item) => item.id)).toEqual(
        primary,
      );
      expect(ordered[ordered.length - 1]?.id).toBe("custom-challenge");
    }

    expect(getContextualChallenges(null)).toEqual(challenges);
  });

  it("flags only industry-common challenges", () => {
    expect(isPrimaryChallengeForIndustry("ecommerce", "customer-support")).toBe(
      true,
    );
    expect(
      isPrimaryChallengeForIndustry("ecommerce", "document-processing"),
    ).toBe(false);
    expect(isPrimaryChallengeForIndustry(null, "customer-support")).toBe(false);
  });
});

describe("local recommendation engine", () => {
  it("builds the tailored e-commerce support + order workflow", () => {
    const requirements = makeRequirements("ecommerce", [
      "customer-support",
      "order-processing",
    ]);
    const recommendation = buildBusinessRecommendation(requirements);

    expect(recommendation.mode).toBe("recommendation");
    expect(recommendation.industryLabel).toBe("E-commerce & Retail");
    expect(recommendation.solutions.length).toBeGreaterThan(0);
    expect(recommendation.solutions.length).toBeLessThanOrEqual(
      BUSINESS_LIMITS.maxSolutions,
    );
    expect(recommendation.solutions[0]?.id).toBe(
      "intelligent-customer-support",
    );
    expect(recommendation.solutionTitle).toBe(
      `${recommendation.solutions[0]?.title} + ${recommendation.solutions[1]?.title}`,
    );
    expect(recommendation.workflow.map((step) => step.label)).toEqual([
      "Customer inquiry",
      "AI intent detection",
      "Order lookup & policy check",
      "Response draft",
      "Human approval when required",
    ]);
    expect(recommendation.workflowSummary).toBe(
      "Customer inquiry → AI intent detection → Order lookup & policy check → Response draft → Human approval when required",
    );
    expect(recommendation.architecture).toContain("Human review queue");
    expect(recommendation.architecture).toContain(
      "Existing tools via APIs & webhooks",
    );
    expect(recommendation.approvals.length).toBeGreaterThan(0);
    expect(recommendation.improvements.length).toBeGreaterThan(0);
    expect(recommendation.sampleInput.title).toBe(
      industryById.ecommerce.sample.title,
    );
    expect(recommendation.sampleInput.title).toBe(
      "Customer inquiry & order context",
    );
    expect(recommendation.sampleOutputTitle).toBe(
      "Support reply draft ready for review",
    );
    expect(recommendation.tabLabel).toBe("My E-commerce");
    expect(recommendation.summary).toContain(
      "For E-commerce & Retail, start with",
    );
  });

  it("explains every recommended solution with rendered, specific details", () => {
    const requirements = makeRequirements("real-estate", ["lead-generation"]);
    const recommendation = buildBusinessRecommendation(requirements);

    for (const solution of recommendation.solutions) {
      expect(solution.title.length).toBeGreaterThan(0);
      expect(solution.problem.length).toBeGreaterThan(0);
      expect(solution.howItWorks.length).toBeGreaterThan(0);
      expect(solution.automated.length).toBeGreaterThan(0);
      expect(solution.humanApproval.length).toBeGreaterThan(0);
      expect(solution.benefits.length).toBeGreaterThan(0);
      expect(solution.technologies.length).toBeGreaterThan(0);
      expect(solution.fitLabel).toBe(
        solution === recommendation.solutions[0]
          ? businessExplorerCopy.primaryFitLabel
          : businessExplorerCopy.supportingFitLabel,
      );

      const rendered = [
        solution.problem,
        solution.howItWorks,
        ...solution.automated,
        ...solution.humanApproval,
        ...solution.benefits,
      ].join(" ");
      expect(rendered).not.toMatch(/\{\w+\}/);
      expect(rendered).toMatch(
        /real estate|buyer|listing|property|tenancy|lease/i,
      );
    }
  });

  it("prefers deterministic automation and conventional software where AI adds no value", () => {
    const cases: readonly [ChallengeId, readonly string[]][] = [
      ["inventory-management", ["workflow-automation", "analytics-dashboards"]],
      [
        "appointment-scheduling",
        ["custom-web-applications", "workflow-automation"],
      ],
      ["reporting-analytics", ["analytics-dashboards", "workflow-automation"]],
      ["crm-integration", ["crm-api-integrations", "mcp-tool-integration"]],
    ];

    for (const [challengeId, expectedIds] of cases) {
      const recommendation = buildBusinessRecommendation(
        makeRequirements("ecommerce", [challengeId]),
      );
      expect(recommendation.mode).toBe("recommendation");
      expect(recommendation.solutions.map((solution) => solution.id)).toEqual(
        expectedIds,
      );
      expect(
        recommendation.solutions.some((solution) => solution.category === "ai"),
      ).toBe(false);
    }
  });

  it("inserts multi-agent workflows only when several AI-heavy steps are selected", () => {
    const recommendation = buildBusinessRecommendation(
      makeRequirements("software-agency", [
        "customer-support",
        "knowledge-management",
        "lead-generation",
      ]),
    );
    expect(recommendation.solutions.map((solution) => solution.id)).toContain(
      "multi-agent-workflows",
    );
    expect(recommendation.solutions.length).toBeLessThanOrEqual(
      BUSINESS_LIMITS.maxSolutions,
    );
  });

  it("returns an honest discovery workflow for custom-only problems", () => {
    const requirements = makeRequirements("other", ["custom-challenge"], {
      customIndustry: "Community repair café",
      businessName: "FixIt Collective",
      details: "Volunteers coordinate pickups over chat and a shared sheet.",
    });
    const recommendation = buildBusinessRecommendation(requirements);

    expect(recommendation.mode).toBe("discovery");
    expect(recommendation.solutions).toEqual([]);
    expect(recommendation.solutionTitle).toBe(
      businessExplorerCopy.discoveryPreviewTitle,
    );
    expect(recommendation.summary).toContain("begin with a short discovery");
    expect(recommendation.workflow.map((step) => step.label)).toEqual([
      "Describe the current workflow",
      "Process map & data check",
      "Opportunity shortlist",
      "Scope review",
    ]);
    expect(recommendation.architecture).toEqual([
      "Discovery working session",
      "Process map",
      "Data & systems check",
      "Scoped first prototype",
    ]);
    expect(recommendation.improvements.join(" ")).toContain(
      "conventional software or simple automation",
    );
    expect(recommendation.sampleOutputTitle).toBe(
      "Discovery brief & next-step options",
    );
    expect(recommendation.sampleOutputText).toContain(
      "including non-AI approaches",
    );
    expect(recommendation.sampleInput.fields[0]?.value).toBe(
      "Volunteers coordinate pickups over chat and a shared sheet.",
    );
    expect(recommendation.tabLabel).toBe("My FixIt Collective");
  });

  it("still recommends mapped solutions when a custom challenge accompanies a known one", () => {
    const recommendation = buildBusinessRecommendation(
      makeRequirements("other", ["repetitive-tasks", "custom-challenge"], {
        customIndustry: "Independent repair shop",
      }),
    );
    expect(recommendation.mode).toBe("recommendation");
    expect(recommendation.solutions.map((solution) => solution.id)).toEqual([
      "workflow-automation",
      "mcp-tool-integration",
    ]);
    expect(recommendation.workflow.length).toBeLessThanOrEqual(5);
    expect(recommendation.summary).toContain("a custom discovery check");
  });

  it("handles every industry and challenge combination without unresolved templates", () => {
    const allChallenges = challenges.map((challenge) => challenge.id);

    for (const industry of industries) {
      // Single challenge with and without a custom industry, name, and notes.
      for (const challengeId of allChallenges) {
        const industryDraft =
          industry.id === "other"
            ? { customIndustry: "Independent research studio" }
            : {};
        const requirements = makeRequirements(industry.id, [challengeId], {
          ...industryDraft,
          businessName: "Sample Business",
          details: "A sample workflow note for testing.",
        });
        const recommendation = buildBusinessRecommendation(requirements);
        const personalized = buildPersonalizedScenario(
          requirements,
          recommendation,
          1,
        );

        expect(recommendation.workflow.length).toBeGreaterThanOrEqual(1);
        expect(recommendation.workflow.length).toBeLessThanOrEqual(5);
        expect(recommendation.solutionTitle.length).toBeGreaterThan(0);
        expect(recommendation.approvals.length).toBeGreaterThan(0);
        expect(recommendation.improvements.length).toBeGreaterThan(0);
        expect(recommendation.sampleInput.fields.length).toBeGreaterThan(0);
        expect(recommendation.workflow.at(-1)?.mode).toBe("review");
        expect(recommendation.tabLabel.startsWith("My ")).toBe(true);
        expect(personalized.scenario.steps.length).toBeLessThanOrEqual(5);
        expect(personalized.scenario.visual).toBe("custom");
        expect(personalized.scenario.isPersonalized).toBe(true);
        expect(personalized.scenario.result.sections.map((item) => item.id)).toEqual([
          "architecture",
          "example-output",
          "improvements",
          "approvals",
        ]);

        const rendered = JSON.stringify({
          recommendation,
          scenario: {
            title: personalized.scenario.title,
            description: personalized.scenario.description,
            sampleNotice: personalized.scenario.sampleNotice,
            input: personalized.scenario.input,
            result: personalized.scenario.result,
          },
        });
        expect(rendered).not.toMatch(/\{\w+\}/);
      }

      // All challenges selected together.
      const all = buildBusinessRecommendation(
        makeRequirements(industry.id, allChallenges, {
          ...(industry.id === "other"
            ? { customIndustry: "Independent research studio" }
            : {}),
        }),
      );
      expect(all.workflow.length).toBeLessThanOrEqual(5);
      expect(all.solutions.length).toBeLessThanOrEqual(
        BUSINESS_LIMITS.maxSolutions,
      );
    }
  });

  it("uses distinct sample data for each industry", () => {
    const titles = industries.map((industry) => industry.sample.title);
    expect(new Set(titles).size).toBe(industries.length);
    const inputValues = industries.map((industry) =>
      industry.sample.fields.map((field) => field.value).join("|"),
    );
    expect(new Set(inputValues).size).toBe(industries.length);
    expect(industryById.other.sample.note).toContain(
      "No existing business is required",
    );
  });

  it("renders templates and preserves unknown tokens", () => {
    const requirements = makeRequirements("restaurants", ["inventory-management"]);
    expect(
      renderBusinessTemplate("A {customer} checks {knowledge}.", requirements),
    ).toBe(
      "A guest checks menus, booking policies, opening hours, and event FAQs.",
    );
    expect(renderBusinessTemplate("Keep {unknown} as is", requirements)).toBe(
      "Keep {unknown} as is",
    );
    expect(lowerFirst("CRM integration")).toBe("cRM integration");
    expect(lowerFirst("")).toBe("");
  });
});

describe("personalized scenario", () => {
  it("derives a revision-keyed scenario from requirements and recommendation", () => {
    const requirements = makeRequirements("ecommerce", [
      "customer-support",
      "order-processing",
    ]);
    const recommendation = buildBusinessRecommendation(requirements);
    const personalized = buildPersonalizedScenario(
      requirements,
      recommendation,
      3,
    );

    expect(personalized.id).toBe("personalized");
    expect(personalized.revision).toBe(3);
    expect(personalized.tabLabel).toBe("My E-commerce");
    expect(personalized.scenario.key).toBe("personalized:3");
    expect(personalized.scenario.id).toBe("personalized");
    expect(personalized.scenario.tabId).toBe("personalized");
    expect(personalized.scenario.icon).toBe(
      recommendation.solutions[0]?.icon,
    );
    expect(personalized.scenario.tone).toBe("indigo");
    expect(personalized.scenario.eyebrow).toBe(
      "Personalized preview · E-commerce & Retail",
    );
    expect(personalized.scenario.title).toBe(recommendation.solutionTitle);
    expect(personalized.scenario.description).toContain(
      "e-commerce & retail covering customer support and order processing",
    );
    expect(personalized.scenario.result.badge).toBe(
      automationPlaygroundCopy.personalBadge,
    );
    expect(personalized.scenario.result.sections[0]?.items).toEqual(
      recommendation.architecture,
    );
    expect(personalized.scenario.sampleNotice).toContain(
      "No live AI, CRM, inbox, or external actions are connected.",
    );
    expect(personalized.scenario.sampleNotice).toContain(
      "E-commerce & Retail",
    );

    const preview = buildPersonalizedPreview(requirements, 4);
    expect(preview.scenario.key).toBe("personalized:4");
    expect(preview.recommendation).toEqual(recommendation);
  });

  it("builds a discovery-flavored scenario for unique problems", () => {
    const requirements = makeRequirements("other", ["custom-challenge"], {
      customIndustry: "Independent film studio",
      details: "Scripts, permits, and call sheets live in three different tools.",
    });
    const personalized = buildPersonalizedPreview(requirements, 1);

    expect(personalized.recommendation.mode).toBe("discovery");
    expect(personalized.scenario.eyebrow).toBe(
      "Personalized preview · discovery workflow",
    );
    expect(personalized.scenario.title).toBe(
      "Discovery-first workflow for your business",
    );
    expect(personalized.scenario.description).toContain(
      "instead of forcing a predetermined AI solution",
    );
    expect(personalized.scenario.icon).toBe("shapes");
    expect(personalized.scenario.tone).toBe("violet");
    expect(personalized.scenario.result.summary).toContain(
      "No technology is prescribed before the workflow is understood.",
    );
    expect(personalized.scenario.input.fields[0]?.value).toBe(
      "Scripts, permits, and call sheets live in three different tools.",
    );
    expect(personalized.scenario.input.title).toBe(
      industryById.other.sample.title,
    );
  });

  it("labels tabs from the business name or industry and truncates long names", () => {
    const base = makeRequirements("healthcare", ["appointment-scheduling"]);
    expect(buildTabLabel(base)).toBe("My Healthcare Practice");
    expect(buildTabLabel({ ...base, businessName: "Northside Clinic" })).toBe(
      "My Northside Clinic",
    );
    expect(
      buildTabLabel({
        ...base,
        businessName: "Northstar Outdoor Collective Group",
      }),
    ).toBe("My Northstar Outdoor Col…");
  });

  it("uses short workflow notes in personalized sample inputs", () => {
    const requirements = makeRequirements("ecommerce", ["customer-support"], {
      details: "x".repeat(300),
    });
    const recommendation = buildBusinessRecommendation(requirements);
    const note = recommendation.sampleInput.fields.find(
      (field) => field.label === "Your workflow note",
    );
    expect(note?.value.endsWith("…")).toBe(true);
    expect(note?.value.length).toBeLessThanOrEqual(150);
    expect(recommendation.sampleInput.fields.at(-1)?.meta).toBe("1 selected");
  });
});

describe("contact message, summary, and submission context", () => {
  it("generates the professional message from actual selections", () => {
    const requirements = makeRequirements("ecommerce", [
      "customer-support",
      "order-processing",
    ]);
    const recommendation = buildBusinessRecommendation(requirements);
    const message = buildBusinessContactMessage(requirements, recommendation);

    expect(message).toBe(
      [
        "Hi Abeer,",
        "",
        "I run an e-commerce business. I'd like to explore automation opportunities for customer support and order processing.",
        "",
        `I explored the personalized automation demonstration and would like to discuss how ${recommendation.solutionTitle} could integrate with my existing workflow.`,
        "",
        "Let's discuss the requirements and possible solutions.",
      ].join("\n"),
    );
  });

  it("includes business names, custom industries, and optional notes", () => {
    const named = buildBusinessRecommendation(
      makeRequirements("ecommerce", ["customer-support"], {
        businessName: "Northstar Outdoor Co.",
        details: "Peak season triples our inbox volume.",
      }),
    );
    const namedMessage = buildBusinessContactMessage(
      makeRequirements("ecommerce", ["customer-support"], {
        businessName: "Northstar Outdoor Co.",
        details: "Peak season triples our inbox volume.",
      }),
      named,
    );
    expect(namedMessage).toContain(
      "I run Northstar Outdoor Co., an e-commerce business.",
    );
    expect(namedMessage).toContain(
      "\n\nAdditional context: Peak season triples our inbox volume.",
    );

    const customReqs = makeRequirements("other", ["custom-challenge"], {
      customIndustry: "Community repair café",
      businessName: "FixIt Collective",
    });
    const customRec = buildBusinessRecommendation(customReqs);
    const customMessage = buildBusinessContactMessage(customReqs, customRec);
    expect(customMessage).toContain(
      "I'm exploring FixIt Collective in Community repair café.",
    );
    expect(customMessage).toContain(
      "I tried the personalized discovery preview and would like to map my workflow before choosing a specific technology.",
    );

    const ideaReqs = makeRequirements("other", ["custom-challenge"], {
      customIndustry: "Personal workflow",
    });
    const ideaMessage = buildBusinessContactMessage(
      ideaReqs,
      buildBusinessRecommendation(ideaReqs),
    );
    expect(ideaMessage).toContain(
      "I'm exploring a new business or project idea in Personal workflow. I'd like to explore automation opportunities for a custom business challenge.",
    );

    const unnamedIdeaReqs = makeRequirements("other", ["custom-challenge"], {
      businessName: "A new project idea",
      customIndustry: "Personal workflow",
    });
    const unnamedIdeaMessage = buildBusinessContactMessage(
      unnamedIdeaReqs,
      buildBusinessRecommendation(unnamedIdeaReqs),
    );
    expect(unnamedIdeaMessage).toContain(
      "I'm exploring A new project idea in Personal workflow.",
    );
  });

  it("builds the summary card and structured submission context", () => {
    const requirements = makeRequirements("ecommerce", [
      "customer-support",
      "order-processing",
    ]);
    const recommendation = buildBusinessRecommendation(requirements);
    const attachment = buildBusinessContactAttachment(
      requirements,
      recommendation,
    );

    expect(attachment.summary.industry).toBe("E-commerce & Retail");
    expect(attachment.summary.businessName).toBe("");
    expect(attachment.summary.challenges).toEqual([
      "Customer Support",
      "Order Processing",
    ]);
    expect(attachment.summary.suggestedSolution).toBe(
      recommendation.solutionTitle,
    );
    expect(attachment.summary.proposedWorkflow).toBe(
      recommendation.workflowSummary,
    );
    expect(attachment.summary.message).toBe(
      buildBusinessContactMessage(requirements, recommendation),
    );

    expect(buildContactBusinessContext(attachment)).toEqual({
      industry: "E-commerce & Retail",
      businessName: undefined,
      challenges: ["Customer Support", "Order Processing"],
      suggestedSolution: recommendation.solutionTitle,
      proposedWorkflow: recommendation.workflowSummary,
      notes: undefined,
    });

    const detailedReqs = makeRequirements("other", ["custom-challenge"], {
      customIndustry: "Community repair café",
      businessName: "FixIt Collective",
      details: "Volunteers coordinate pickups over chat.",
    });
    const detailedAttachment = buildBusinessContactAttachment(
      detailedReqs,
      buildBusinessRecommendation(detailedReqs),
    );
    expect(detailedAttachment.summary.suggestedSolution).toBe(
      businessExplorerCopy.summaryDiscoverySolution,
    );
    expect(detailedAttachment.summary.proposedWorkflow).toBe(
      businessExplorerCopy.summaryDiscoveryWorkflow,
    );
    expect(buildContactBusinessContext(detailedAttachment)).toEqual({
      industry: "Community repair café",
      businessName: "FixIt Collective",
      challenges: ["Custom Business Challenges"],
      suggestedSolution: businessExplorerCopy.summaryDiscoverySolution,
      proposedWorkflow: businessExplorerCopy.summaryDiscoveryWorkflow,
      notes: "Volunteers coordinate pickups over chat.",
    });
  });

  it("keeps every challenge definition aligned with the lookup map", () => {
    for (const challenge of challenges) {
      expect(challengeById[challenge.id]).toBe(challenge);
    }
  });
});
