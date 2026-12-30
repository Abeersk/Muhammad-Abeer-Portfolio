import {
  businessExplorerCopy,
  challengeById,
  challenges,
  industries,
  industryById,
  solutionById,
  solutions,
  solutionCategoryLabels,
} from "@/data/business-solutions";
import { automationPlaygroundCopy } from "@/data/automation-playground";
import type {
  AutomationInputData,
  AutomationInputField,
  AutomationResultSection,
  AutomationScenario,
  AutomationStep,
  BusinessContactAttachment,
  BusinessContactSummary,
  BusinessRecommendation,
  BusinessRequirements,
  BusinessRequirementsDraft,
  ChallengeDefinition,
  ChallengeId,
  ContactBusinessContext,
  IndustryId,
  IndustryProfile,
  PersonalizedScenario,
  RecommendedSolution,
  SolutionId,
} from "@/types/automation";

export const BUSINESS_LIMITS = {
  businessNameMax: 60,
  customIndustryMax: 80,
  detailsMax: 1200,
  maxSolutions: 4,
} as const;

const ALL_CHALLENGE_IDS: readonly ChallengeId[] = challenges.map(
  (challenge) => challenge.id,
);

const INDUSTRY_IDS: readonly IndustryId[] = industries.map(
  (industry) => industry.id,
);

const AI_HEAVY_CHALLENGES: readonly ChallengeId[] = [
  "customer-support",
  "lead-generation",
  "email-communication",
  "knowledge-management",
];

export type RequirementFieldErrors = Partial<
  Record<"industryId" | "customIndustry" | "businessName" | "challengeIds" | "details", string>
>;

export const emptyBusinessDraft: BusinessRequirementsDraft = {
  industryId: null,
  customIndustry: "",
  businessName: "",
  challengeIds: [],
  details: "",
};

export function isIndustryId(value: unknown): value is IndustryId {
  return (
    typeof value === "string" &&
    (INDUSTRY_IDS as readonly string[]).includes(value)
  );
}

export function isChallengeId(value: unknown): value is ChallengeId {
  return (
    typeof value === "string" &&
    (ALL_CHALLENGE_IDS as readonly string[]).includes(value)
  );
}

/** Lowercases only the first character so terms like CRM keep their casing. */
export function lowerFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function upperFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function dedupe<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}

export function draftFromRequirements(
  requirements: BusinessRequirements,
): BusinessRequirementsDraft {
  return {
    industryId: requirements.industryId,
    customIndustry:
      requirements.industryId === "other" ? requirements.industryLabel : "",
    businessName: requirements.businessName,
    challengeIds: requirements.challengeIds,
    details: requirements.details,
  };
}

export function validateBusinessStepOne(
  draft: BusinessRequirementsDraft,
): RequirementFieldErrors {
  const errors: RequirementFieldErrors = {};
  if (!draft.industryId || !isIndustryId(draft.industryId)) {
    errors.industryId = businessExplorerCopy.industryRequiredError;
  }
  if (draft.industryId === "other" && draft.customIndustry.trim().length < 2) {
    errors.customIndustry = businessExplorerCopy.customIndustryRequiredError;
  }
  if (draft.businessName.trim().length > BUSINESS_LIMITS.businessNameMax) {
    errors.businessName = `Keep the business name to ${BUSINESS_LIMITS.businessNameMax} characters or fewer.`;
  }
  return errors;
}

export function validateBusinessStepTwo(
  draft: BusinessRequirementsDraft,
): RequirementFieldErrors {
  const errors: RequirementFieldErrors = {};
  const validChallenges = draft.challengeIds.filter(isChallengeId);
  if (validChallenges.length === 0) {
    errors.challengeIds = businessExplorerCopy.challengeRequiredError;
  }
  if (draft.details.trim().length > BUSINESS_LIMITS.detailsMax) {
    errors.details = `Keep the description to ${BUSINESS_LIMITS.detailsMax} characters or fewer.`;
  }
  return errors;
}

/**
 * Normalizes draft state into validated, session-only requirements.
 * Returns null when either step is invalid.
 */
export function buildBusinessRequirements(
  draft: BusinessRequirementsDraft,
): BusinessRequirements | null {
  const errors = {
    ...validateBusinessStepOne(draft),
    ...validateBusinessStepTwo(draft),
  };
  if (Object.keys(errors).length > 0) return null;

  const industryId = draft.industryId;
  if (!industryId) return null;
  const profile = industryById[industryId];
  const customIndustry = draft.customIndustry.trim();
  const challengeIds = dedupe(
    draft.challengeIds.filter(isChallengeId),
  );

  return {
    industryId,
    industryLabel:
      industryId === "other" && customIndustry
        ? customIndustry
        : profile.label,
    businessName: draft.businessName.trim(),
    challengeIds,
    challengeLabels: challengeIds.map((id) => challengeById[id].label),
    details: draft.details.trim(),
  };
}

/**
 * Returns every challenge, with the ones common to the selected industry
 * first. All 14 challenges remain selectable so visitors can describe
 * cross-industry problems.
 */
export function getContextualChallenges(
  industryId: IndustryId | null,
): readonly ChallengeDefinition[] {
  if (!industryId) return challenges;
  const profile = industryById[industryId];
  const primaryOrder = new Map(
    profile.primaryChallengeIds.map((id, index) => [id, index]),
  );
  return [...challenges].sort((a, b) => {
    const aIndex = primaryOrder.get(a.id);
    const bIndex = primaryOrder.get(b.id);
    if (aIndex !== undefined && bIndex !== undefined) return aIndex - bIndex;
    if (aIndex !== undefined) return -1;
    if (bIndex !== undefined) return 1;
    return 0;
  });
}

export function isPrimaryChallengeForIndustry(
  industryId: IndustryId | null,
  challengeId: ChallengeId,
): boolean {
  if (!industryId) return false;
  return industryById[industryId].primaryChallengeIds.includes(challengeId);
}

function resolveTemplateTokens(
  requirements: BusinessRequirements,
): Record<string, string> {
  const profile = industryById[requirements.industryId];
  const industryPhrase =
    requirements.industryId === "other"
      ? lowerFirst(requirements.industryLabel)
      : profile.tokens.industryPhrase;
  return {
    industryPhrase,
    customer: profile.tokens.customerNoun,
    Customer: upperFirst(profile.tokens.customerNoun),
    workExamples: profile.tokens.workExamples,
    systems: profile.tokens.systems,
    documents: profile.tokens.documents,
    knowledge: profile.tokens.knowledge,
  };
}

export function renderBusinessTemplate(
  template: string,
  requirements: BusinessRequirements,
): string {
  const tokens = resolveTemplateTokens(requirements);
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    return tokens[key] ?? match;
  });
}

function getOrderedSelectedChallenges(
  requirements: BusinessRequirements,
): readonly ChallengeDefinition[] {
  const profile = industryById[requirements.industryId];
  const selected = requirements.challengeIds
    .map((id) => challengeById[id])
    .filter((challenge): challenge is ChallengeDefinition => Boolean(challenge));
  const primaryOrder = new Map(
    profile.primaryChallengeIds.map((id, index) => [id, index]),
  );
  return [...selected].sort((a, b) => {
    const aIndex = primaryOrder.get(a.id);
    const bIndex = primaryOrder.get(b.id);
    if (aIndex !== undefined && bIndex !== undefined) return aIndex - bIndex;
    if (aIndex !== undefined) return -1;
    if (bIndex !== undefined) return 1;
    return requirements.challengeIds.indexOf(a.id) - requirements.challengeIds.indexOf(b.id);
  });
}

function formatNaturalList(items: readonly string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function withStepIds(
  steps: readonly Omit<AutomationStep, "id">[],
  prefix: string,
  requirements: BusinessRequirements,
): AutomationStep[] {
  return steps.map((step, index) => ({
    ...step,
    description: renderBusinessTemplate(step.description, requirements),
    id: `${prefix}-${index + 1}`,
  }));
}

function buildRecommendedSolutions(
  solutionIds: readonly SolutionId[],
  requirements: BusinessRequirements,
): RecommendedSolution[] {
  return solutionIds.map((solutionId, index) => {
    const definition = solutionById[solutionId];
    return {
      id: definition.id,
      title: definition.title,
      category: definition.category,
      icon: definition.icon,
      fitLabel:
        index === 0
          ? businessExplorerCopy.primaryFitLabel
          : businessExplorerCopy.supportingFitLabel,
      problem: renderBusinessTemplate(definition.problem, requirements),
      howItWorks: renderBusinessTemplate(definition.howItWorks, requirements),
      automated: definition.automated.map((item) =>
        renderBusinessTemplate(item, requirements),
      ),
      humanApproval: definition.humanApproval.map((item) =>
        renderBusinessTemplate(item, requirements),
      ),
      benefits: definition.benefits.map((item) =>
        renderBusinessTemplate(item, requirements),
      ),
      technologies: definition.technologies.map((item) =>
        renderBusinessTemplate(item, requirements),
      ),
    };
  });
}

function buildDiscoveryWorkflow(
  requirements: BusinessRequirements,
  ordered: readonly ChallengeDefinition[],
): AutomationStep[] {
  const custom = challengeById["custom-challenge"];
  const hasCustomOnly = ordered.every(
    (challenge) => challenge.id === "custom-challenge",
  );
  const base = hasCustomOnly ? custom : ordered[0] ?? custom;
  const steps: Omit<AutomationStep, "id">[] = [
    {
      label: "Describe the current workflow",
      description:
        requirements.details
          ? "Starts from the workflow notes you shared and the sample context."
          : "Starts by mapping how requests arrive, who touches them, and where they wait.",
      icon: "message-circle",
      mode: "input",
    },
    ...base.workflowSteps.filter(
      (step) => step.label !== "Discovery conversation",
    ),
    base.reviewStep,
  ];
  return withStepIds(steps, "discovery", requirements);
}

function buildRecommendationWorkflow(
  requirements: BusinessRequirements,
  ordered: readonly ChallengeDefinition[],
): AutomationStep[] {
  const profile = industryById[requirements.industryId];

  if (
    profile.workflowRecipe &&
    profile.workflowRecipe.requiredChallengeIds.every((id) =>
      requirements.challengeIds.includes(id),
    )
  ) {
    return withStepIds(profile.workflowRecipe.steps, "personal", requirements);
  }

  const selected = ordered.filter(
    (challenge) => challenge.id !== "custom-challenge",
  );
  const primary = selected[0] ?? ordered[0] ?? challengeById["repetitive-tasks"];
  const secondary = selected[1];
  const steps: Omit<AutomationStep, "id">[] = [];

  for (const step of primary.workflowSteps) {
    steps.push(step);
  }

  if (secondary) {
    const secondaryStep = secondary.workflowSteps[0];
    if (
      secondaryStep &&
      !steps.some((step) => step.label === secondaryStep.label)
    ) {
      steps.push(secondaryStep);
    }
  }

  if (steps.length < 4) {
    steps.push({
      label: "Record outcome & audit trail",
      description:
        "Logs the result with its context and sends the owner a concise summary.",
      icon: "clipboard-check",
      mode: "automation",
    });
  }

  steps.push(primary.reviewStep);
  return withStepIds(steps.slice(0, 5), "personal", requirements);
}

function buildDiscoveryRecommendation(
  requirements: BusinessRequirements,
  ordered: readonly ChallengeDefinition[],
): BusinessRecommendation {
  const workflow = buildDiscoveryWorkflow(requirements, ordered);
  const workflowSummary = workflow.map((step) => step.label).join(" → ");
  const profile = industryById[requirements.industryId];
  const sampleInput = buildSampleInput(requirements, ordered, profile);
  const improvements = dedupe([
    "A shared map of the current process, handoffs, and bottlenecks.",
    "A clearer view of which data and system constraints matter before building.",
    "A shortlist of practical options — including conventional software or simple automation where that fits better than AI.",
  ]);
  const approvals = [
    businessExplorerCopy.discoverySteps[0]?.description ??
      "Confirm the process map before any build starts.",
    "You approve the scope and success criteria of any prototype before implementation.",
    "Any production integration or external action is reviewed before release.",
  ];

  return {
    mode: "discovery",
    industryId: requirements.industryId,
    industryLabel: requirements.industryLabel,
    businessName: requirements.businessName,
    challenges: ordered.map((challenge) => ({
      id: challenge.id,
      label: challenge.label,
      messageLabel: challenge.messageLabel,
    })),
    details: requirements.details,
    solutionTitle: businessExplorerCopy.discoveryPreviewTitle,
    summary:
      "Unique or custom requirements: begin with a short discovery process instead of prescribing AI before the workflow is understood.",
    solutions: [],
    workflow,
    workflowSummary,
    architecture: [
      "Discovery working session",
      "Process map",
      "Data & systems check",
      "Scoped first prototype",
    ],
    improvements,
    approvals,
    sampleInput,
    sampleOutputTitle: "Discovery brief & next-step options",
    sampleOutputText: renderBusinessTemplate(
      challengeById["custom-challenge"].outputExample,
      requirements,
    ),
    tabLabel: buildTabLabel(requirements),
  };
}

export function buildTabLabel(requirements: BusinessRequirements): string {
  if (requirements.businessName) {
    const trimmed =
      requirements.businessName.length > 22
        ? `${requirements.businessName.slice(0, 21).trimEnd()}…`
        : requirements.businessName;
    return `My ${trimmed}`;
  }
  return industryById[requirements.industryId].tabLabel;
}

function buildSampleInput(
  requirements: BusinessRequirements,
  ordered: readonly ChallengeDefinition[],
  profile: IndustryProfile,
): AutomationInputData {
  const baseFields: AutomationInputField[] = [];
  if (requirements.industryId === "other") {
    const processValue = requirements.details
      ? requirements.details.length > 170
        ? `${requirements.details.slice(0, 169).trimEnd()}…`
        : requirements.details
      : "A shared inbox and spreadsheet hold requests while one person coordinates each handoff.";
    baseFields.push({
      label: "Current workflow (sample)",
      value: processValue,
      icon: "workflow",
      tone: profile.tone,
    });
    baseFields.push({
      label: "Existing tools (sample)",
      value: renderBusinessTemplate("Shared inbox, spreadsheets, and {systems}", requirements),
      icon: "database",
    });
  } else {
    for (const field of profile.sample.fields) {
      baseFields.push({
        ...field,
        value:
          field.label === "Customer message" && requirements.businessName
            ? renderBusinessTemplate(field.value, requirements)
            : field.value,
      });
    }
    if (requirements.details) {
      baseFields.push({
        label: "Your workflow note",
        value:
          requirements.details.length > 150
            ? `${requirements.details.slice(0, 149).trimEnd()}…`
            : requirements.details,
        icon: "clipboard-pen",
      });
    }
  }

  baseFields.push({
    label: "Selected focus areas",
    value:
      ordered.length > 0
        ? ordered.map((challenge) => challenge.label).join(" · ")
        : "Workflow discovery",
    icon: "list-checks",
    tone: profile.tone,
    meta: `${ordered.length} selected`,
  });

  return {
    sourceLabel: profile.sample.sourceLabel,
    title:
      requirements.businessName &&
      requirements.industryId !== "other"
        ? `${requirements.businessName} · sample workflow`
        : profile.sample.title,
    subtitle:
      requirements.industryId === "other"
        ? `${requirements.industryLabel} · sample data`
        : `${profile.label}${requirements.businessName ? ` · ${requirements.businessName}` : ""} · sample data`,
    fields: baseFields,
    note: profile.sample.note,
  };
}

/**
 * Local, deterministic recommendation engine. It maps selected challenges to
 * solution templates, prioritising the selected industry's common challenges,
 * and returns a discovery workflow when only a custom/unique challenge is
 * selected. No network or paid API is used.
 */
export function buildBusinessRecommendation(
  requirements: BusinessRequirements,
): BusinessRecommendation {
  const ordered = getOrderedSelectedChallenges(requirements);
  const onlyCustom =
    ordered.length === 0 ||
    ordered.every((challenge) => challenge.id === "custom-challenge");

  if (onlyCustom) {
    return buildDiscoveryRecommendation(requirements, ordered);
  }

  const mapped: SolutionId[] = [];
  for (const challenge of ordered) {
    for (const solutionId of challenge.solutionIds) {
      if (!mapped.includes(solutionId)) mapped.push(solutionId);
    }
  }

  if (mapped.length === 0) {
    return buildDiscoveryRecommendation(requirements, ordered);
  }

  const aiHeavySelected = ordered.filter((challenge) =>
    AI_HEAVY_CHALLENGES.includes(challenge.id),
  ).length;
  const mappedAiCount = mapped.filter(
    (solutionId) => solutionById[solutionId].category === "ai",
  ).length;

  if (
    (mappedAiCount >= 3 || (aiHeavySelected >= 2 && mappedAiCount >= 2)) &&
    !mapped.includes("multi-agent-workflows")
  ) {
    mapped.splice(1, 0, "multi-agent-workflows");
  }

  const solutionIds = mapped.slice(0, BUSINESS_LIMITS.maxSolutions);
  const recommendedSolutions = buildRecommendedSolutions(
    solutionIds,
    requirements,
  );
  const workflow = buildRecommendationWorkflow(requirements, ordered);
  const workflowSummary = workflow.map((step) => step.label).join(" → ");
  const solutionTitle = recommendedSolutions
    .slice(0, 2)
    .map((solution) => solution.title)
    .join(" + ");

  const improvements = dedupe([
    ...ordered.slice(0, 3).map((challenge) =>
      renderBusinessTemplate(challenge.improvement, requirements),
    ),
    ...(recommendedSolutions[0]?.benefits.slice(0, 1).map((benefit) =>
      lowerFirst(benefit),
    ) ?? []),
  ]).slice(0, 4);

  const approvals = dedupe(
    recommendedSolutions
      .flatMap((solution) => solution.humanApproval)
      .slice(0, 4),
  );
  if (approvals.length === 0) {
    approvals.push("Review exceptions before changes reach live systems.");
  }

  const architecture = dedupe([
    ...recommendedSolutions.slice(0, 3).map((solution) => solution.title),
    "Existing tools via APIs & webhooks",
    approvals.length > 0 ? "Human review queue" : "",
  ]).filter((item) => item.length > 0);

  const primaryChallengeLabel = ordered
    .filter((challenge) => challenge.id !== "custom-challenge")
    .map((challenge) => challenge.messageLabel);
  const secondaryChallenge = ordered.find(
    (challenge) => challenge.id === "custom-challenge",
  );
  const challengeSummary = formatNaturalList(primaryChallengeLabel);
  const businessLabel = requirements.businessName || requirements.industryLabel;
  const outputChallenge =
    ordered.find((challenge) => challenge.id !== "custom-challenge") ??
    ordered[0];
  const sampleOutputTitle = outputChallenge
    ? renderBusinessTemplate(outputChallenge.outputTitle, requirements)
    : "Sample workflow output";
  const sampleInput = buildSampleInput(
    requirements,
    ordered,
    industryById[requirements.industryId],
  );

  const summary = `For ${businessLabel}, start with ${solutionTitle}. This preview focuses on ${challengeSummary}${
    secondaryChallenge ? " and a custom discovery check" : ""
  }, using deterministic rules where AI is not needed.`;

  return {
    mode: "recommendation",
    industryId: requirements.industryId,
    industryLabel: requirements.industryLabel,
    businessName: requirements.businessName,
    challenges: ordered.map((challenge) => ({
      id: challenge.id,
      label: challenge.label,
      messageLabel: challenge.messageLabel,
    })),
    details: requirements.details,
    solutionTitle,
    summary,
    solutions: recommendedSolutions,
    workflow,
    workflowSummary,
    architecture,
    improvements,
    approvals,
    sampleInput,
    sampleOutputTitle,
    sampleOutputText: outputChallenge
      ? renderBusinessTemplate(outputChallenge.outputExample, requirements)
      : "",
    tabLabel: buildTabLabel(requirements),
  };
}

function buildPersonalizedResult(
  recommendation: BusinessRecommendation,
): AutomationScenario["result"] {
  const sections: AutomationResultSection[] = [
    {
      id: "architecture",
      label: "Recommended automation architecture",
      kind: "chips",
      items: recommendation.architecture,
    },
    {
      id: "example-output",
      label: "Example output",
      kind: "text",
      tone: recommendation.mode === "discovery" ? "violet" : "indigo",
      text: recommendation.sampleOutputText,
    },
    {
      id: "improvements",
      label: "Potential operational improvements",
      kind: "list",
      items: recommendation.improvements,
    },
    {
      id: "approvals",
      label: "Human approval checkpoints",
      kind: "list",
      items: recommendation.approvals,
    },
  ];

  return {
    badge: automationPlaygroundCopy.personalBadge,
    title: recommendation.sampleOutputTitle,
    summary:
      recommendation.mode === "discovery"
        ? "Simulated discovery preview using sample data. No technology is prescribed before the workflow is understood."
        : "Simulated example output using sample data. No live AI model or external system was queried.",
    sections,
    footer:
      "Interactive preview only — built locally from your selections. No live AI calls or external actions.",
  };
}

export function buildPersonalizedScenario(
  requirements: BusinessRequirements,
  recommendation: BusinessRecommendation,
  revision: number,
): PersonalizedScenario {
  const profile = industryById[requirements.industryId];
  const primarySolution = recommendation.solutions[0];
  const scenario: AutomationScenario = {
    key: `personalized:${revision}`,
    id: "personalized",
    tabId: "personalized",
    label: recommendation.tabLabel,
    shortLabel: recommendation.tabLabel.replace(/^My\s+/i, ""),
    icon: primarySolution?.icon ?? profile.icon,
    tone: profile.tone,
    visual: "custom",
    isPersonalized: true,
    eyebrow:
      recommendation.mode === "discovery"
        ? "Personalized preview · discovery workflow"
        : `Personalized preview · ${requirements.industryLabel}`,
    title:
      recommendation.mode === "discovery"
        ? "Discovery-first workflow for your business"
        : recommendation.solutionTitle,
    description:
      recommendation.mode === "discovery"
        ? "A practical first pass that maps the workflow and shortlists options instead of forcing a predetermined AI solution."
        : `A tailored simulation for ${requirements.industryLabel.toLowerCase()} covering ${formatNaturalList(
            recommendation.challenges
              .filter((challenge) => challenge.id !== "custom-challenge")
              .map((challenge) => challenge.messageLabel),
          ) || "your selected workflow"}.`,
    input: recommendation.sampleInput,
    steps: recommendation.workflow,
    result: buildPersonalizedResult(recommendation),
    sampleNotice: `Personalized interactive preview for ${requirements.industryLabel} using sample data. No live AI, CRM, inbox, or external actions are connected.`,
  };

  return {
    id: "personalized",
    revision,
    tabLabel: recommendation.tabLabel,
    requirements,
    recommendation,
    scenario,
  };
}

export function buildPersonalizedPreview(
  requirements: BusinessRequirements,
  revision: number,
): PersonalizedScenario {
  const recommendation = buildBusinessRecommendation(requirements);
  return buildPersonalizedScenario(requirements, recommendation, revision);
}

export function buildBusinessContactMessage(
  requirements: BusinessRequirements,
  recommendation: BusinessRecommendation,
): string {
  const profile = industryById[requirements.industryId];
  const customLabel =
    requirements.industryId === "other" &&
    requirements.industryLabel !== profile.label
      ? requirements.industryLabel
      : "";

  let opening: string;
  if (requirements.industryId === "other") {
    if (requirements.businessName) {
      opening = `I'm exploring ${requirements.businessName}${
        customLabel ? ` in ${customLabel}` : ""
      }.`;
    } else if (customLabel) {
      opening = `I'm exploring a new business or project idea in ${customLabel}.`;
    } else {
      opening = "I'm exploring a new business or project idea.";
    }
  } else {
    const template = requirements.businessName
      ? profile.messageOpening.withName
      : profile.messageOpening.withoutName;
    opening = template.replace("{name}", requirements.businessName);
  }

  const challengeLabels = recommendation.challenges.map(
    (challenge) => challenge.messageLabel,
  );
  const challengeSentence = formatNaturalList(challengeLabels);
  const solutionSentence =
    recommendation.mode === "discovery"
      ? "I tried the personalized discovery preview and would like to map my workflow before choosing a specific technology."
      : `I explored the personalized automation demonstration and would like to discuss how ${recommendation.solutionTitle} could integrate with my existing workflow.`;

  const lines = [
    "Hi Abeer,",
    "",
    `${opening} I'd like to explore automation opportunities for ${challengeSentence}.`,
    "",
    solutionSentence,
    "",
    "Let's discuss the requirements and possible solutions.",
  ];

  if (requirements.details) {
    lines.push("", `Additional context: ${requirements.details}`);
  }

  return lines.join("\n");
}

export function buildBusinessContactSummary(
  requirements: BusinessRequirements,
  recommendation: BusinessRecommendation,
): BusinessContactSummary {
  const message = buildBusinessContactMessage(requirements, recommendation);
  const discovery = recommendation.mode === "discovery";
  return {
    industry: requirements.industryLabel,
    businessName: requirements.businessName,
    challenges: recommendation.challenges.map((challenge) => challenge.label),
    suggestedSolution: discovery
      ? businessExplorerCopy.summaryDiscoverySolution
      : recommendation.solutionTitle,
    proposedWorkflow: discovery
      ? businessExplorerCopy.summaryDiscoveryWorkflow
      : recommendation.workflowSummary,
    message,
  };
}

export function buildBusinessContactAttachment(
  requirements: BusinessRequirements,
  recommendation: BusinessRecommendation,
): BusinessContactAttachment {
  return {
    requirements,
    recommendation,
    summary: buildBusinessContactSummary(requirements, recommendation),
  };
}

export function buildContactBusinessContext(
  attachment: BusinessContactAttachment,
): ContactBusinessContext {
  const { requirements, summary } = attachment;
  return {
    industry: summary.industry,
    businessName: summary.businessName || undefined,
    challenges: summary.challenges,
    suggestedSolution: summary.suggestedSolution,
    proposedWorkflow: summary.proposedWorkflow,
    notes: requirements.details || undefined,
  };
}

/** Convenience selectors used by UI components. */
export function getIndustryProfile(industryId: IndustryId): IndustryProfile {
  return industryById[industryId];
}

export function getSolutionCategoryLabel(
  category: RecommendedSolution["category"],
): string {
  return solutionCategoryLabels[category];
}

export const businessDirectory = {
  industries,
  challenges,
  solutions,
} as const;
