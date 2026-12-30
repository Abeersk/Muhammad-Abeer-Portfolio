/**
 * Types for the AI Automation Playground, the Business Solutions Explorer,
 * and the personalized scenario that bridges both into the Contact section.
 *
 * Everything in this feature is a deterministic, client-side simulation or a
 * local rule-based recommendation. No type here implies a live LLM call,
 * external action, or persistent storage.
 */

export type AutomationIconKey =
  | "mail"
  | "book-open-check"
  | "boxes"
  | "sparkles"
  | "brain-circuit"
  | "database"
  | "shield-check"
  | "file-check"
  | "send"
  | "refresh"
  | "play-circle"
  | "workflow"
  | "search"
  | "file-text"
  | "package-search"
  | "triangle-alert"
  | "user-check"
  | "message-square"
  | "shopping-bag"
  | "store"
  | "building"
  | "graduation-cap"
  | "stethoscope"
  | "utensils"
  | "factory"
  | "sprout"
  | "code"
  | "briefcase"
  | "rocket"
  | "shapes"
  | "repeat"
  | "headset"
  | "target"
  | "calendar-clock"
  | "shopping-cart"
  | "clipboard-list"
  | "library"
  | "chart"
  | "plug"
  | "users"
  | "wrench"
  | "puzzle"
  | "layers"
  | "network"
  | "bot"
  | "git-branch"
  | "cable"
  | "message-circle"
  | "clipboard-check"
  | "scan-text"
  | "circle-help"
  | "lightbulb"
  | "pen-tool"
  | "blocks"
  | "server-cog"
  | "waypoints"
  | "list-checks"
  | "webhook"
  | "circuit-board"
  | "folder-search"
  | "scale"
  | "house"
  | "heart-pulse"
  | "chef-hat"
  | "truck"
  | "wheat"
  | "laptop"
  | "user-round"
  | "clipboard-pen"
  | "wand-sparkles"
  | "file-search"
  | "messages-square"
  | "zap"
  | "circle-check"
  | "arrow-up-right"
  | "check"
  | "loader"
  | "play"
  | "rotate-ccw";

export type AutomationTone =
  | "indigo"
  | "cyan"
  | "emerald"
  | "amber"
  | "violet"
  | "red";

export type AutomationScenarioId = "email" | "knowledge" | "inventory";
export type AutomationTabId = AutomationScenarioId | "personalized";
export type AutomationStatus = "idle" | "running" | "complete";

/** Mechanical role of a workflow step, used for small, honest labels. */
export type AutomationStepMode = "input" | "ai" | "rules" | "automation" | "review";

export type AutomationStep = {
  id: string;
  label: string;
  description: string;
  icon: AutomationIconKey;
  mode: AutomationStepMode;
};

export type AutomationInputField = {
  label: string;
  value: string;
  icon?: AutomationIconKey;
  tone?: AutomationTone;
  meta?: string;
};

export type AutomationInputData = {
  sourceLabel: string;
  title: string;
  subtitle?: string;
  fields: readonly AutomationInputField[];
  note?: string;
};

export type AutomationResultEntry = {
  label: string;
  value: string;
  tone?: AutomationTone;
  icon?: AutomationIconKey;
};

export type AutomationResultSection = {
  id: string;
  label: string;
  kind: "text" | "list" | "entries" | "chips";
  tone?: AutomationTone;
  text?: string;
  items?: readonly string[];
  entries?: readonly AutomationResultEntry[];
};

export type AutomationResultData = {
  badge: string;
  title: string;
  summary: string;
  sections: readonly AutomationResultSection[];
  footer?: string;
};

export type AutomationVisualVariant = "email" | "knowledge" | "inventory" | "custom";

export type AutomationScenario = {
  /** Stable run key; includes the revision for personalized scenarios. */
  key: string;
  id: string;
  tabId: AutomationTabId;
  label: string;
  /** Short noun phrase for titles and compact UI. */
  shortLabel: string;
  icon: AutomationIconKey;
  tone: AutomationTone;
  visual: AutomationVisualVariant;
  isPersonalized: boolean;
  eyebrow: string;
  title: string;
  description: string;
  input: AutomationInputData;
  steps: readonly AutomationStep[];
  result: AutomationResultData;
  sampleNotice: string;
};

/* ------------------------- Playground / discovery ---------------------- */

export type BusinessDiscoveryStage = {
  id: string;
  title: string;
  description: string;
  icon: AutomationIconKey;
  tag: string;
};

export type AutomationPlaygroundCopy = {
  eyebrow: string;
  heading: string;
  description: string;
  /** Compact status badges shown with the local-simulation notice. */
  demoBadges: readonly string[];
  demoHint: string;
  scenarioGroupLabel: string;
  businessTabLabel: string;
  runLabel: string;
  runningLabel: string;
  replayLabel: string;
  replaySimulationLabel: string;
  resetLabel: string;
  personalTabCloseLabel: string;
  personalEditLabel: string;
  personalDiscussLabel: string;
  personalBadge: string;
  personalDataNote: string;
  inputHeading: string;
  processingHeading: string;
  outputHeading: string;
  stepCounterLabel: string;
  progressLabel: string;
  statusLabels: Record<AutomationStatus, string>;
  stateMessages: {
    idleTitle: string;
    idleDescription: string;
    runningTitle: string;
    runningDescription: string;
    completeTitle: string;
    completeDescription: string;
    outputIdleTitle: string;
    outputIdleDescription: string;
    outputCompleteTitle: string;
  };
  timelineLabel: string;
  stepModeLabels: Record<AutomationStepMode, string>;
  sampleDataLabel: string;
  discovery: {
    eyebrow: string;
    heading: string;
    description: string;
    approachLabel: string;
    ctaLabel: string;
    supportingText: string;
    stageHint: string;
    stagesLabel: string;
  };
};

/* ------------------------- Business requirements ----------------------- */

export type IndustryId =
  | "ecommerce"
  | "real-estate"
  | "education"
  | "healthcare"
  | "restaurants"
  | "manufacturing"
  | "agriculture"
  | "software-agency"
  | "professional-services"
  | "startups"
  | "other";

export type ChallengeId =
  | "repetitive-tasks"
  | "customer-support"
  | "lead-generation"
  | "appointment-scheduling"
  | "email-communication"
  | "inventory-management"
  | "order-processing"
  | "document-processing"
  | "knowledge-management"
  | "reporting-analytics"
  | "data-entry-sync"
  | "crm-integration"
  | "team-productivity"
  | "custom-challenge";

export type SolutionId =
  | "ai-agents"
  | "multi-agent-workflows"
  | "workflow-automation"
  | "rag-knowledge-assistants"
  | "intelligent-customer-support"
  | "crm-api-integrations"
  | "mcp-tool-integration"
  | "custom-web-applications"
  | "analytics-dashboards"
  | "document-intelligence"
  | "human-in-the-loop-approval"
  | "custom-software-solutions";

export type SolutionCategory = "ai" | "automation" | "integration" | "software" | "hybrid";

/** Local form state while the explorer is open. */
export type BusinessRequirementsDraft = {
  industryId: IndustryId | null;
  customIndustry: string;
  businessName: string;
  challengeIds: readonly ChallengeId[];
  details: string;
};

/** Normalized, validated requirements stored in session-only React state. */
export type BusinessRequirements = {
  industryId: IndustryId;
  industryLabel: string;
  businessName: string;
  challengeIds: readonly ChallengeId[];
  challengeLabels: readonly string[];
  details: string;
};

export type IndustryProfile = {
  id: IndustryId;
  label: string;
  shortLabel: string;
  tabLabel: string;
  icon: AutomationIconKey;
  tone: AutomationTone;
  description: string;
  primaryChallengeIds: readonly ChallengeId[];
  /** Template tokens used by the local recommendation engine. */
  tokens: {
    industryPhrase: string;
    customerNoun: string;
    workExamples: string;
    systems: string;
    documents: string;
    knowledge: string;
  };
  /** Simulated sample data for the personalized input panel. */
  sample: {
    sourceLabel: string;
    title: string;
    fields: readonly AutomationInputField[];
    note: string;
  };
  /** Sentence used to begin the generated contact message. */
  messageOpening: {
    withName: string;
    withoutName: string;
  };
  /** Optional recipe that makes a common combination read naturally. */
  workflowRecipe?: {
    requiredChallengeIds: readonly ChallengeId[];
    steps: readonly Omit<AutomationStep, "id">[];
  };
};

export type ChallengeDefinition = {
  id: ChallengeId;
  label: string;
  /** Sentence-case phrase used in generated messages. */
  messageLabel: string;
  description: string;
  icon: AutomationIconKey;
  solutionIds: readonly SolutionId[];
  workflowSteps: readonly Omit<AutomationStep, "id">[];
  reviewStep: Omit<AutomationStep, "id">;
  improvement: string;
  outputTitle: string;
  outputExample: string;
};

export type SolutionDefinition = {
  id: SolutionId;
  title: string;
  category: SolutionCategory;
  icon: AutomationIconKey;
  problem: string;
  howItWorks: string;
  automated: readonly string[];
  humanApproval: readonly string[];
  benefits: readonly string[];
  technologies: readonly string[];
};

export type RecommendedSolution = {
  id: SolutionId;
  title: string;
  category: SolutionCategory;
  icon: AutomationIconKey;
  fitLabel: string;
  problem: string;
  howItWorks: string;
  automated: readonly string[];
  humanApproval: readonly string[];
  benefits: readonly string[];
  technologies: readonly string[];
};

export type BusinessRecommendation = {
  mode: "recommendation" | "discovery";
  industryId: IndustryId;
  industryLabel: string;
  businessName: string;
  challenges: readonly {
    id: ChallengeId;
    label: string;
    messageLabel: string;
  }[];
  details: string;
  solutionTitle: string;
  summary: string;
  solutions: readonly RecommendedSolution[];
  workflow: readonly AutomationStep[];
  workflowSummary: string;
  architecture: readonly string[];
  improvements: readonly string[];
  approvals: readonly string[];
  sampleInput: AutomationInputData;
  sampleOutputTitle: string;
  sampleOutputText: string;
  tabLabel: string;
};

export type PersonalizedScenario = {
  id: "personalized";
  revision: number;
  tabLabel: string;
  requirements: BusinessRequirements;
  recommendation: BusinessRecommendation;
  scenario: AutomationScenario;
};

export type BusinessContactSummary = {
  industry: string;
  businessName: string;
  challenges: readonly string[];
  suggestedSolution: string;
  proposedWorkflow: string;
  message: string;
};

export type BusinessContactAttachment = {
  requirements: BusinessRequirements;
  recommendation: BusinessRecommendation;
  summary: BusinessContactSummary;
};

/**
 * Suggested role-enquiry message offered from the résumé dialog. The
 * monotonically increasing `id` lets the contact form retrigger its
 * conflict-safe prefill on repeated clicks.
 */
export type ContactRoleEnquiry = {
  id: number;
  message: string;
};

/** Optional structured context appended to the contact submission email. */
export type ContactBusinessContext = {
  industry: string;
  businessName?: string;
  challenges: readonly string[];
  suggestedSolution: string;
  proposedWorkflow: string;
  notes?: string;
};
