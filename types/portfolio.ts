/** Lucide icon keys for the Interactive Labs header dropdown. */
export type NavMenuIcon = "sparkles" | "workflow" | "building";

/** One destination inside the Interactive Labs dropdown. */
export type NavMenuItem = {
  label: string;
  description: string;
  href: `#${string}`;
  icon: NavMenuIcon;
};

export type NavItem = {
  label: string;
  href: `#${string}`;
  /** Renders the emerald emphasis used by the reference lab navigation. */
  emphasis?: boolean;
  /**
   * False while the target section is scheduled for a later migration phase.
   * Unavailable items stay in the data (so copy/order are preserved) but are
   * hidden from site chrome to avoid dead anchors.
   */
  available?: boolean;
  /**
   * When present, the header renders this item as a dropdown trigger and the
   * linked `href` is its primary destination (also used for scroll-spy and
   * mobile navigation).
   */
  items?: readonly NavMenuItem[];
};

export type SocialIcon = "github" | "linkedin" | "upwork" | "x" | "mail";

export type SocialLink = {
  label: string;
  href: string;
  icon: SocialIcon;
};

export type Profile = {
  name: string;
  initials: string;
  /** MA monogram logo used by the header and footer. */
  brandLogo: string;
  /** Optional scale factor to visually balance logo artwork with different transparent margins. */
  brandLogoScale?: number;
  role: string;
  /** Optional public showcase email. Contact form delivery uses server-only env config. */
  email: string | null;
  location: string;
  typedPhrases: readonly string[];
  socials: readonly SocialLink[];
  resume: {
    summary: string;
    pdfPath: string;
    /** Existing availability status shown in the hero and résumé preview. */
    availability: string;
    coreExpertise: readonly string[];
    selectedProjects: readonly {
      projectId: string;
      name: string;
      description: string;
    }[];
    education: readonly {
      program: string;
      institution: string;
    }[];
    careerFocus: readonly string[];
    /** Clarifies that Forward Deployed Engineering is a target path, not employment. */
    careerFocusNote: string;
  };
};

/* ---------------------------- Certifications ---------------------------- */

export type CertificationStatus = "issued" | "in-progress";

/** Local certificate preview assets supported by the UI. */
export type CertificateAssetKind = "image" | "pdf";

export type CertificateAssetAvailability = {
  /** Safe public URL path, e.g. `/certificates/agentic-ai.webp`. */
  path: string;
  kind: CertificateAssetKind;
};

export type Certification = {
  id: string;
  title: string;
  issuer: string;
  status: CertificationStatus;
  /**
   * Display date supplied by the owner (e.g. "March 2026"). Required when
   * `status` is `"issued"`; optional expected date for `"in-progress"`.
   */
  completionDate: string | null;
  credentialId: string | null;
  /** Public verification URL; only https URLs are rendered as links. */
  verificationUrl: string | null;
  /** Local preview asset path under `/public`, e.g. `/certificates/foo.png`. */
  assetPath: string | null;
  /** Meaningful alt text for the local certificate asset. */
  assetAlt: string;
  /** Must be true only after the owner confirms the credential is genuine. */
  verified: boolean;
};

export type CertificationCardData = {
  certification: Certification;
  asset: CertificateAssetAvailability | null;
};

export type CertificationsContent = {
  badgeLabel: string;
  title: string;
  /** Optional section description; omitted from the UI when null. */
  description: string | null;
  statusLabels: Readonly<Record<CertificationStatus, string>>;
  issuerLabel: string;
  issuedDateLabel: string;
  expectedDateLabel: string;
  credentialIdLabel: string;
  verifyLabel: string;
  previewLabel: string;
  viewPdfLabel: string;
  opensInNewTabLabel: string;
  previewDialog: {
    eyebrow: string;
    closeIconLabel: string;
    closeButtonLabel: string;
  };
};

export type SiteConfig = {
  name: string;
  title: string;
  description: string;
  keywords: readonly string[];
  author: string;
  /** Verified focus areas used by structured data only. */
  knowsAbout: readonly string[];
  ogTitle: string;
  ogDescription: string;
  twitterTitle: string;
  twitterDescription: string;
};

/** Icon keys resolved through the client-safe icon map in components/shared/icons. */
export type IconKey =
  | "bot"
  | "layers"
  | "link"
  | "graduation-cap"
  | "user"
  | "building"
  | "book-open"
  | "map-pin"
  | "compass"
  | "briefcase"
  | "plug"
  | "settings"
  | "search"
  | "git-branch"
  | "monitor"
  | "code"
  | "server"
  | "database"
  | "cloud"
  | "palette"
  | "zap"
  /* MCP Simulator data-driven icons */
  | "message-square"
  | "brain"
  | "check-check"
  | "file-text"
  | "network"
  | "triangle-alert";

/* ------------------------------- Hero ---------------------------------- */

export type HeroBadgeTone =
  | "emerald"
  | "indigo"
  | "blue"
  | "cyan"
  | "purple";

export type HeroBadge = {
  id: string;
  title: string;
  description: string;
  tone: HeroBadgeTone;
  icon?: IconKey;
  /** Availability badge uses the pulsing emerald status dot. */
  pulse?: boolean;
};

export type HeroContent = {
  availabilityLabel: string;
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  intro: {
    lead: string;
    name: string;
    middle: string;
    focus: string;
  };
  /** Compact expertise badges under the hero intro. */
  techStack: readonly string[];
  portrait: {
    name: string;
    caption: string;
    /** Which hero portrait treatment to show. */
    display: "placeholder" | "image";
    /** Owner-supplied hero portrait under public/. */
    image: {
      src: string;
      alt: string;
    };
  };
  badges: readonly HeroBadge[];
};

/* ------------------------------- About --------------------------------- */

export type AboutFactTone = "indigo" | "purple" | "blue";

export type AboutFact = {
  id: string;
  label: string;
  value: string;
  icon: IconKey;
  tone: AboutFactTone;
};

export type LearningChipTone = "indigo" | "cyan" | "emerald" | "purple";

export type LearningChip = {
  label: string;
  tone: LearningChipTone;
};

export type AboutEmphasis = "strong" | "accent" | "cyan" | "emerald";

export type AboutTextSegment = {
  text: string;
  /** Existing accent styles used to highlight key ideas. */
  emphasis?: AboutEmphasis;
  /** Links the segment to an existing project case study when provided. */
  projectId?: string;
};

export type AboutParagraph = readonly AboutTextSegment[];

export type AboutCareerDirection = {
  eyebrow: string;
  title: string;
  description: string;
  badges: readonly string[];
};

export type AboutContent = {
  badgeLabel: string;
  title: string;
  paragraphs: readonly AboutParagraph[];
  facts: readonly AboutFact[];
  learningTitle: string;
  learning: readonly LearningChip[];
  careerDirection: AboutCareerDirection;
};

/* ------------------------------ Services ------------------------------- */

export type ServiceTone =
  | "purple"
  | "emerald"
  | "cyan"
  | "blue"
  | "pink"
  | "indigo";

export type Service = {
  id: string;
  title: string;
  description: string;
  icon: IconKey;
  tone: ServiceTone;
};

/* ------------------------------- Skills -------------------------------- */

export type SkillTier = "core" | "familiar" | "learning";
export type SkillTierFilter = "all" | SkillTier;

export type Skill = {
  name: string;
  tier: SkillTier;
};

export type SkillOverviewTone =
  | "blue"
  | "emerald"
  | "purple"
  | "cyan"
  | "pink"
  | "amber";

export type SkillGroup = {
  id: string;
  /** Full heading used for the overview card and connected-view inspector. */
  title: string;
  /** Short label used on connected-view network nodes. */
  label: string;
  /** Accent used by the connected network node, icon, and inspector. */
  color: string;
  icon: IconKey;
  overviewTone: SkillOverviewTone;
  skills: readonly Skill[];
};

export type SkillTierOption = {
  id: SkillTierFilter;
  label: string;
  /** Accent used by filter buttons and the connected-view legend. */
  color: string;
};

export type SkillsContent = {
  badgeLabel: string;
  title: string;
  description: string;
  filterGroupLabel: string;
  tiers: readonly SkillTierOption[];
  legendTiers: readonly SkillTierOption[];
  viewGroupLabel: string;
  views: {
    overview: string;
    connected: string;
  };
  networkLabel: string;
  emptyMessage: string;
  countSingular: string;
  countPlural: string;
  tierSuffixSeparator: string;
};

/* ---------------------------- Agent Core ------------------------------- */

export type AgentNodeId =
  | "A"
  | "B"
  | "C"
  | "D"
  | "E"
  | "F"
  | "G"
  | "H"
  | "I"
  | "J"
  | "K"
  | "L";

export type AgentEdgeId =
  | "ab"
  | "bc"
  | "cd"
  | "de"
  | "ef"
  | "fg"
  | "gi"
  | "ih"
  | "dh"
  | "jc"
  | "lc"
  | "ki";

export type AgentBranchId = "yes" | "no";

export type AgentSvgText = {
  x: number;
  y: number;
  text: string;
  fill: string;
  fontSize: number;
  fontWeight?: number;
};

export type AgentNodeGeometry =
  | {
      kind: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
      rx: number;
      fill: string;
      strokeWidth: number;
      dashed?: boolean;
      breathing?: boolean;
      texts: readonly AgentSvgText[];
    }
  | {
      kind: "diamond";
      points: string;
      fill: string;
      strokeWidth: number;
      texts: readonly AgentSvgText[];
    };

export type AgentNodeMeta = {
  id: AgentNodeId;
  tag: string;
  title: string;
  description: string;
  color: string;
  ariaLabel: string;
  geometry: AgentNodeGeometry;
};

export type AgentEdgeMeta = {
  id: AgentEdgeId;
  from: AgentNodeId;
  to: AgentNodeId;
  path: string;
  stroke: string;
  strokeOpacity: number;
  branch: AgentBranchId | null;
  dash?: string;
};

export type AgentTraceStep = {
  node: AgentNodeId;
  edge: AgentEdgeId | null;
  label: string;
};

export type AgentAmbientPacket = {
  path: string;
  color: string;
  radius: number;
  durationMs: number;
  beginDelayMs?: number;
};

export type AgentCoreData = {
  nodeOrder: readonly AgentNodeId[];
  nodes: Record<AgentNodeId, AgentNodeMeta>;
  edges: readonly AgentEdgeMeta[];
  branches: Record<AgentBranchId, readonly AgentTraceStep[]>;
  ambientPackets: readonly AgentAmbientPacket[];
  timings: {
    autoCycleMs: number;
    traceStepMs: number;
    reducedTraceStepMs: number;
    traceSettleMs: number;
    packetMs: number;
    packetCleanupMs: number;
    edgePulseMs: number;
    inspectorSwapMs: number;
    visibilityThreshold: number;
  };
  labels: {
    eyebrow: string;
    title: string;
    badge: string;
    branchGroupLabel: string;
    branchYes: string;
    branchNo: string;
    pause: string;
    resume: string;
    replay: string;
    trace: string;
    tracing: string;
    hint: string;
    flowLabels: Record<AgentBranchId, string>;
    placeholder: string;
    svgLabel: string;
    initialNode: AgentNodeId;
    initialStatus: string;
    autoPrefix: string;
    tracePrefix: string;
    manualStatus: string;
    inspectStatus: string;
    pausedStatus: string;
  };
};

/* ----------------------------- Experience ------------------------------ */

export type ExperienceTone = "blue" | "indigo" | "purple";

export type TimelineEntry = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tone: ExperienceTone;
};

export type ExperienceContent = {
  heading: string;
  subheading: string;
  quote: string;
  signature: string;
  location: string;
  entries: readonly TimelineEntry[];
};

/* ------------------------------ Projects ------------------------------- */

export type ProjectCategory = "ai" | "fullstack";
export type ProjectFilterId = "all" | ProjectCategory;

export type ProjectStatusTone = "emerald" | "amber" | "cyan";
export type ProjectCategoryTone = "purple" | "blue" | "emerald" | "indigo";
export type ProjectFlowTone = "cyan" | "blue" | "emerald" | "indigo";
export type ProjectProgressWidth = "4/5" | "3/4";
export type ProjectProgressGradient =
  | "indigo-cyan-emerald"
  | "blue-indigo"
  | "emerald-cyan"
  | "purple-indigo";
export type ProjectVisualizationStyle = "layers" | "circuit" | "mcp";
export type ProjectPreviewTone = "purple" | "blue" | "emerald" | "cyan";

export type Project = {
  id: string;
  /** Short title shown on the grid card. */
  cardTitle: string;
  /** Full title shown in the case-study dialog. */
  modalTitle: string;
  status: string;
  statusTone: ProjectStatusTone;
  categoryTag: string;
  categoryTone: ProjectCategoryTone;
  /** Category ids used by the combined category + search filter. */
  categories: readonly ProjectCategory[];
  description: string;
  /** Tech chips shown on the card. */
  tags: readonly string[];
  /** Extra lowercase search keywords matching the reference data-tech. */
  techKeywords: readonly string[];
  flowLabel: string;
  flowTone: ProjectFlowTone;
  progressWidth: ProjectProgressWidth;
  progressGradient: ProjectProgressGradient;
  previewIcon: IconKey;
  previewTone: ProjectPreviewTone;
  overview: string;
  problem: string;
  solution: string;
  /** Optional project-specific section labels for concise case studies. */
  caseStudyHeadings?: {
    problemHeading?: string;
    solutionHeading?: string;
    architectureHeading?: string;
    featuresHeading?: string;
    techHeading?: string;
  };
  /** Ongoing development focus for in-progress projects. */
  developmentFocus?: readonly string[];
  /** Attribution for forks or upstream educational material. */
  attribution?: string;
  features: readonly string[];
  tech: readonly string[];
  workflow: readonly string[];
  workflowNotes: readonly string[];
  visualization: ProjectVisualizationStyle;
  hasRagUniverse: boolean;
  /**
   * Verified repository/demo URLs only. `null` means no verified public URL
   * has been supplied yet; the UI shows a truthful pending state instead of a
   * profile-root or invented link (reference.html only linked the GitHub root
   * and left every demo empty).
   */
  repoUrl: string | null;
  demoUrl: string | null;
};

export type ProjectFilterOption = {
  id: ProjectFilterId;
  label: string;
};

export type RagCluster = {
  label: string;
  x: number;
  y: number;
  color: string;
  relevant: boolean;
};

export type ProjectsContent = {
  badgeLabel: string;
  title: string;
  description: string;
  searchLabel: string;
  searchPlaceholder: string;
  /** Corner label on local conceptual project thumbnails (no screenshots supplied). */
  conceptualPreviewLabel: string;
  filters: readonly ProjectFilterOption[];
  emptyTitle: string;
  emptyDescription: string;
  clearFiltersLabel: string;
  caseStudyLabel: string;
  dialog: {
    eyebrow: string;
    problemHeading: string;
    solutionHeading: string;
    focusHeading: string;
    architectureHeading: string;
    featuresHeading: string;
    techHeading: string;
    openRepositoryLabel: string;
    repositoryPendingLabel: string;
    liveDemoLabel: string;
    demoPendingLabel: string;
    closeButtonLabel: string;
    closeIconLabel: string;
  };
  visualization: {
    conceptualNote: string;
    circuitHeading: string;
    layersHeading: string;
    mcpHeading: string;
    mcpNote: string;
    play: string;
    pause: string;
    resume: string;
    replay: string;
    initialNote: string;
  };
  rag: {
    title: string;
    runLabel: string;
    resetLabel: string;
    defaultResult: string;
    simulatedResult: string;
    clusters: readonly RagCluster[];
    dotsPerCluster: number;
  };
};

/* ----------------------------- Simulator ------------------------------ */

export type SimulatorScenarioId = "spec" | "mcp" | "rag" | "error";

/** Accent tones for scenario cards (reference emerald/indigo/cyan/red). */
export type SimulatorScenarioTone = "emerald" | "indigo" | "cyan" | "red";

/** Accent tones for the five pipeline-stage icons. */
export type SimulatorStepTone = "indigo" | "purple" | "cyan" | "emerald";

export type SimulatorJsonPrimitive = string | number | boolean | null;

export type SimulatorJsonValue =
  | SimulatorJsonPrimitive
  | readonly SimulatorJsonValue[]
  | { readonly [key: string]: SimulatorJsonValue };

export type SimulatorJsonObject = {
  readonly [key: string]: SimulatorJsonValue;
};

export type SimulatorScenario = {
  id: SimulatorScenarioId;
  /** `<option>` label, e.g. "1. Spec-Kit Validation". */
  optionLabel: string;
  /** Scenario card title; matches the reference button copy. */
  title: string;
  description: string;
  tone: SimulatorScenarioTone;
  icon: IconKey;
  isError: boolean;
  /** Five execution log lines from reference.html lines 1766-1791. */
  logs: readonly string[];
  request: SimulatorJsonObject;
  response: SimulatorJsonObject;
};

export type SimulatorStep = {
  /** 1-based step number displayed as "STEP 1" … "STEP 5". */
  step: number;
  label: string;
  icon: IconKey;
  tone: SimulatorStepTone;
};

/** Overall run status of the simulator state machine. */
export type SimulatorStatus = "idle" | "running" | "success" | "error";

/** Per-stage presentation state derived from the current run. */
export type SimulatorStepState = "pending" | "active" | "error";

export type SimulatorContent = {
  badgeLabel: string;
  title: string;
  description: string;
  /** Compact labels shown beside the local-simulation disclaimer. */
  noticeBadges: readonly string[];
  simulatedNotice: string;
  scenarioLabel: string;
  pipelineLabel: string;
  steps: readonly SimulatorStep[];
  stepPrefix: string;
  stepStateLabels: Readonly<Record<SimulatorStepState, string>>;
  logsLabel: string;
  readyLogs: readonly string[];
  resetLogs: readonly string[];
  statusLabel: string;
  runtimeLabel: string;
  statusText: Readonly<Record<SimulatorStatus, string>>;
  actions: {
    retry: string;
    retryToast: string;
    replay: string;
    resetLabel: string;
  };
  json: {
    requestLabel: string;
    responseLabel: string;
  };
  initialRequest: SimulatorJsonObject;
  initialResponse: SimulatorJsonObject;
  pendingResponse: SimulatorJsonObject;
  /** Log line cadence from reference.html (one line/stage every 320 ms). */
  cadenceMs: number;
  /** Error styling begins at this zero-based log/stage index (index ≥ 3). */
  errorFromLogIndex: number;
};

/* ------------------------------ Contact ------------------------------- */

/** Public error codes returned by `POST /api/contact`. */
export type ContactErrorCode =
  | "invalid_input"
  | "rate_limited"
  | "not_configured"
  | "send_failed";

export type ContactApiResponse =
  | { ok: true }
  | { ok: false; code: ContactErrorCode };

export type ContactContent = {
  eyebrow: string;
  title: string;
  description: string;
  location: string;
  emailCopyLabel: string;
  emailCopiedMessage: string;
  emailCopyErrorMessage: string;
  form: {
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitLabel: string;
    submittingLabel: string;
    directEmailLabel: string;
    directEmailSubject: string;
    honeypotLabel: string;
    privacyNote: string;
  };
  feedback: {
    success: string;
    invalid_input: string;
    rate_limited: string;
    not_configured: string;
    send_failed: string;
    network_error: string;
  };
};
