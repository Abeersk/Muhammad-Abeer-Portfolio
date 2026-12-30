import type {
  AutomationPlaygroundCopy,
  AutomationScenario,
  AutomationScenarioId,
  BusinessDiscoveryStage,
} from "@/types/automation";

/**
 * Interactive AI Automation Playground content (`#automation-playground`).
 * Three standard scenarios show the same left → core → right simulation
 * pattern with distinct data, steps, outputs, accents, and honest labels:
 * email and knowledge scenarios are illustrative AI workflows; Smart
 * Inventory is explicitly deterministic rules. Nothing here calls a live
 * model, inbox, database, or external service.
 */
export const automationPlaygroundCopy: AutomationPlaygroundCopy = {
  eyebrow: "INTERACTIVE EXPERIENCE",
  heading: "AI Automation Playground",
  description:
    "Explore how intelligent systems transform everyday challenges into automated workflows.",
  demoBadges: ["Interactive Demo", "Sample Data"],
  demoHint:
    "This simulation uses sample data. No live AI services or email accounts are connected.",
  scenarioGroupLabel: "Automation scenarios",
  businessTabLabel: "+ Your Business",
  runLabel: "Run Automation",
  runningLabel: "Running…",
  replayLabel: "Replay",
  replaySimulationLabel: "Replay Simulation",
  resetLabel: "Reset",
  personalTabCloseLabel: "Close personalized scenario tab",
  personalEditLabel: "Edit Requirements",
  personalDiscussLabel: "Discuss My Business",
  personalBadge: "Personalized preview",
  personalDataNote:
    "Personalized scenarios live in temporary browser memory only and disappear when you refresh.",
  inputHeading: "Input data",
  processingHeading: "Processing core",
  outputHeading: "Generated result",
  stepCounterLabel: "Automation progress",
  progressLabel: "Step",
  statusLabels: {
    idle: "Idle",
    running: "Processing",
    complete: "Completed",
  },
  stateMessages: {
    idleTitle: "Ready to run",
    idleDescription:
      "Press Run Automation to watch the workflow move from input to reviewed output.",
    runningTitle: "Automating workflow",
    runningDescription:
      "The processing core is stepping through the workflow with sample data.",
    completeTitle: "Run complete",
    completeDescription:
      "Review the sample result on the right, then replay or reset the workflow.",
    outputIdleTitle: "Result appears here",
    outputIdleDescription:
      "Run the workflow to generate a sample result. Nothing leaves this page.",
    outputCompleteTitle: "Generated result",
  },
  timelineLabel: "Workflow stages",
  stepModeLabels: {
    input: "Input",
    ai: "AI step",
    rules: "Rule check",
    automation: "Automation",
    review: "Human checkpoint",
  },
  sampleDataLabel: "Sample data",
  discovery: {
    eyebrow: "✦ BUSINESS SOLUTIONS",
    heading: "What could AI do for your business?",
    description:
      "Every business has different challenges. Let's understand your problem first and explore the right combination of AI, automation and custom software for your workflow.",
    approachLabel:
      "Problem-first · Forward-deployed · Built around how your team already works",
    ctaLabel: "Explore Solutions for Your Business",
    supportingText:
      "Have a unique challenge? Discover what we could build together.",
    stageHint:
      "Hover, focus, or select a stage to see how we would work together.",
    stagesLabel: "How we work together",
  },
};

export const standardScenarios: readonly AutomationScenario[] = [
  {
    key: "email",
    id: "email",
    tabId: "email",
    label: "Email Automation",
    shortLabel: "Email automation",
    icon: "mail",
    tone: "indigo",
    visual: "email",
    isPersonalized: false,
    eyebrow: "Simulated workflow · sample inbox",
    title: "Incoming email → reviewed draft",
    description:
      "Watch a customer message move through intent classification, information extraction, and response drafting — stopping at a human review checkpoint.",
    sampleNotice:
      "This simulation uses sample data. No live AI services or email accounts are connected.",
    input: {
      sourceLabel: "Sample email",
      title: "Incoming customer message",
      subtitle: "Customer care inbox · illustrative message",
      fields: [
        {
          label: "From",
          value: "Maya Chen <maya.chen@example.com>",
          icon: "user-round",
        },
        {
          label: "Subject",
          value: "Where is my order #NS-4821?",
          icon: "mail",
          tone: "indigo",
        },
        {
          label: "Message",
          value:
            "Hi, I ordered a trail jacket last week and the tracking says it was delivered yesterday. Only one of the two items arrived. Could you check what happened and let me know if the second parcel is still coming?",
          icon: "message-square",
        },
      ],
      note: "Illustrative message. Order number and sender are fictional sample data.",
    },
    steps: [
      {
        id: "email-intake",
        label: "Incoming email",
        description:
          "A new customer message arrives with an order reference and a delivery exception.",
        icon: "mail",
        mode: "input",
      },
      {
        id: "email-intent",
        label: "Intent classification",
        description:
          "Identifies a delivery-status question with a missing-item concern.",
        icon: "brain-circuit",
        mode: "ai",
      },
      {
        id: "email-extract",
        label: "Information extraction",
        description:
          "Pulls out order #NS-4821, the item count, and the delivery issue.",
        icon: "scan-text",
        mode: "ai",
      },
      {
        id: "email-response",
        label: "Response generation",
        description:
          "Drafts a concise, empathetic reply with clear next steps.",
        icon: "pen-tool",
        mode: "ai",
      },
      {
        id: "email-review",
        label: "Draft ready for review",
        description:
          "Stops before sending so a teammate can verify and approve the response.",
        icon: "user-check",
        mode: "review",
      },
    ],
    result: {
      badge: "Draft ready for review",
      title: "Reviewed reply prepared",
      summary:
        "Illustrative draft generated from the sample email. No message was sent.",
      sections: [
        {
          id: "email-entities",
          label: "Extracted context",
          kind: "entries",
          entries: [
            {
              label: "Intent",
              value: "Delivery exception · order status",
              icon: "brain-circuit",
              tone: "indigo",
            },
            {
              label: "Order",
              value: "#NS-4821 · split shipment",
              icon: "package-search",
              tone: "indigo",
            },
            {
              label: "Next action",
              value: "Verify second parcel tracking",
              icon: "clipboard-check",
              tone: "cyan",
            },
          ],
        },
        {
          id: "email-draft",
          label: "Suggested draft",
          kind: "text",
          tone: "indigo",
          text: "Hi Maya,\n\nThanks for reaching out. I'm sorry only one item from order #NS-4821 has arrived so far. Your order was split into two parcels, and the second parcel is still in transit.\n\nI've flagged the tracking details for a manual check, and a teammate will confirm the updated delivery window shortly.\n\nBest,\nCustomer Care",
        },
        {
          id: "email-checklist",
          label: "Review checklist",
          kind: "list",
          items: [
            "Verify the second parcel's tracking before sending.",
            "Confirm the updated delivery window with the carrier.",
            "Approve or edit the draft before it leaves the inbox.",
          ],
        },
      ],
      footer:
        "Illustrative output only — no email was read, sent, or stored by this page.",
    },
  },
  {
    key: "knowledge",
    id: "knowledge",
    tabId: "knowledge",
    label: "AI Knowledge Assistant",
    shortLabel: "knowledge assistant",
    icon: "book-open-check",
    tone: "cyan",
    visual: "knowledge",
    isPersonalized: false,
    eyebrow: "Simulated workflow · sample knowledge base",
    title: "Question → grounded answer with references",
    description:
      "Follow a policy question through retrieval, context selection, and a grounded answer that stays tied to sample source excerpts.",
    sampleNotice:
      "This simulation uses sample data. No live AI services, vector databases, or external documents are connected.",
    input: {
      sourceLabel: "Sample question",
      title: "User question",
      subtitle: "Support knowledge assistant · illustrative query",
      fields: [
        {
          label: "Question",
          value:
            "Can a customer return a used trail jacket after 45 days if the zipper failed?",
          icon: "message-circle",
          tone: "cyan",
        },
        {
          label: "Knowledge sources",
          value: "Returns Policy · Warranty Guide · Product Care Manual",
          icon: "database",
        },
        {
          label: "Access scope",
          value: "Customer-facing policy excerpts only",
          icon: "shield-check",
        },
      ],
      note: "Fictional sample policies are used so the demo has no real customer data.",
    },
    steps: [
      {
        id: "knowledge-question",
        label: "User question",
        description:
          "Receives the question and identifies returns, warranty, and time-limit topics.",
        icon: "message-circle",
        mode: "input",
      },
      {
        id: "knowledge-retrieve",
        label: "Knowledge retrieval",
        description:
          "Searches the sample policy set for passages related to faulty zippers.",
        icon: "search",
        mode: "automation",
      },
      {
        id: "knowledge-select",
        label: "Context selection",
        description:
          "Keeps the passages covering return windows, defects, and warranty review.",
        icon: "folder-search",
        mode: "rules",
      },
      {
        id: "knowledge-ground",
        label: "Grounded response",
        description:
          "Composes an answer using only the selected sample passages.",
        icon: "book-open-check",
        mode: "ai",
      },
      {
        id: "knowledge-references",
        label: "References attached",
        description:
          "Shows source excerpts beside the answer so the claim can be checked.",
        icon: "file-check",
        mode: "review",
      },
    ],
    result: {
      badge: "Answer grounded",
      title: "Answer with sample references",
      summary:
        "Draft answer limited to the retrieved sample excerpts. Eligibility is left to a human agent.",
      sections: [
        {
          id: "knowledge-answer",
          label: "Answer",
          kind: "text",
          tone: "cyan",
          text: "A used item can fall outside the standard 30-day return window, but a zipper failure may still be covered by the limited warranty. The policy asks customers to submit photos and proof of purchase so the support team can assess whether the fault is a manufacturing defect. Final eligibility is confirmed by a support agent.",
        },
        {
          id: "knowledge-refs",
          label: "Sample references",
          kind: "entries",
          entries: [
            {
              label: "Returns Policy · §4.2",
              value:
                "“Items showing a manufacturing defect may be reviewed outside the standard return window.”",
              icon: "file-text",
              tone: "cyan",
            },
            {
              label: "Warranty Guide · Zippers",
              value:
                "“Zipper failures require photos, proof of purchase, and a support review.”",
              icon: "shield-check",
              tone: "cyan",
            },
            {
              label: "Product Care · Trail Jacket",
              value:
                "“Do not force a jammed zipper; contact support for assessment.”",
              icon: "book-open-check",
            },
          ],
        },
        {
          id: "knowledge-guardrails",
          label: "Guardrails shown",
          kind: "list",
          items: [
            "Answer only from retrieved sample passages.",
            "Display references so the visitor can verify the source.",
            "Hand final eligibility decisions to a human agent.",
          ],
        },
      ],
      footer:
        "Illustrative retrieval only — no live vector database or model was queried.",
    },
  },
  {
    key: "inventory",
    id: "inventory",
    tabId: "inventory",
    label: "Smart Inventory",
    shortLabel: "inventory rules",
    icon: "boxes",
    tone: "amber",
    visual: "inventory",
    isPersonalized: false,
    eyebrow: "Simulated workflow · deterministic rules",
    title: "Inventory data → expiry & stock risk alerts",
    description:
      "A rules-first workflow checks expiry windows and reorder points, flags risk, and prepares practical restock actions — without pretending an AI model is needed.",
    sampleNotice:
      "This simulation uses sample data. Deterministic rules only — no AI model, live inventory system, or supplier is connected.",
    input: {
      sourceLabel: "Sample inventory snapshot",
      title: "Daily stock & expiry data",
      subtitle: "4 illustrative SKUs · rules evaluated locally",
      fields: [
        {
          label: "Greek yogurt 1kg",
          value: "3 units on hand · expires today",
          icon: "package-search",
          tone: "red",
          meta: "Expiry risk",
        },
        {
          label: "Cold-pressed juice 500ml",
          value: "8 units on hand · expires in 2 days",
          icon: "package-search",
          tone: "amber",
          meta: "Near expiry",
        },
        {
          label: "Cold brew concentrate",
          value: "0 units on hand · reorder point 12",
          icon: "triangle-alert",
          tone: "red",
          meta: "Stockout",
        },
        {
          label: "Oat crackers 200g",
          value: "42 units on hand · expires in 21 days",
          icon: "boxes",
          tone: "emerald",
          meta: "Healthy",
        },
      ],
      note: "Sample SKU rows only. Thresholds and dates are illustrative.",
    },
    steps: [
      {
        id: "inventory-load",
        label: "Inventory data",
        description:
          "Loads sample stock, expiry dates, and reorder points for each SKU.",
        icon: "boxes",
        mode: "input",
      },
      {
        id: "inventory-expiry",
        label: "Expiry analysis",
        description:
          "Compares each batch expiry date against the supplied sample date.",
        icon: "calendar-clock",
        mode: "rules",
      },
      {
        id: "inventory-stock",
        label: "Stock analysis",
        description:
          "Checks on-hand quantities against each SKU's reorder point.",
        icon: "chart",
        mode: "rules",
      },
      {
        id: "inventory-risk",
        label: "Risk detection",
        description:
          "Flags expired-today, near-expiry, and out-of-stock rows.",
        icon: "triangle-alert",
        mode: "rules",
      },
      {
        id: "inventory-actions",
        label: "Restock recommendations",
        description:
          "Builds a prioritized action list and an owner alert summary.",
        icon: "clipboard-list",
        mode: "automation",
      },
    ],
    result: {
      badge: "Rules evaluated",
      title: "Risk flags & restock plan",
      summary:
        "Deterministic rule output from the sample rows. No AI model is used in this scenario.",
      sections: [
        {
          id: "inventory-flags",
          label: "Risk flags",
          kind: "entries",
          entries: [
            {
              label: "Greek yogurt 1kg",
              value: "Expires today · move to markdown/removal list",
              icon: "triangle-alert",
              tone: "red",
            },
            {
              label: "Cold-pressed juice 500ml",
              value: "2 days left · prioritize in tomorrow's promotion",
              icon: "calendar-clock",
              tone: "amber",
            },
            {
              label: "Cold brew concentrate",
              value: "Out of stock · reorder 24 units",
              icon: "package-search",
              tone: "red",
            },
            {
              label: "Oat crackers 200g",
              value: "Healthy cover · no action needed",
              icon: "circle-check",
              tone: "emerald",
            },
          ],
        },
        {
          id: "inventory-restock",
          label: "Recommended actions",
          kind: "list",
          items: [
            "Create a draft reorder for 24 units of Cold brew concentrate.",
            "Review Greek yogurt 1kg for markdown or removal today.",
            "Feature Cold-pressed juice 500ml in tomorrow's storefront banner.",
            "Send a concise exception summary to the inventory owner.",
          ],
        },
        {
          id: "inventory-guardrails",
          label: "Guardrails",
          kind: "list",
          items: [
            "Rules run only against the supplied sample rows.",
            "Purchase orders require owner approval before submission.",
            "Expiry write-offs follow the store's existing policy.",
          ],
        },
      ],
      footer:
        "Illustrative output only — no inventory system or supplier was contacted.",
    },
  },
];

export const standardScenarioIds: readonly AutomationScenarioId[] =
  standardScenarios.map((scenario) => scenario.id as AutomationScenarioId);

export const businessDiscoveryStages: readonly BusinessDiscoveryStage[] = [
  {
    id: "understand",
    title: "Understand the Problem",
    tag: "01 · Listen",
    description:
      "We map how work happens today, where handoffs stall, and which bottlenecks actually matter. The goal is to understand your process before suggesting any technology.",
    icon: "search",
  },
  {
    id: "explore",
    title: "Explore Solutions",
    tag: "02 · Evaluate",
    description:
      "Together we compare practical options — AI, workflow automation, integrations, or conventional software — and choose the simplest approach that fits the problem.",
    icon: "lightbulb",
  },
  {
    id: "design",
    title: "Design the Workflow",
    tag: "03 · Shape",
    description:
      "We define triggers, data flow, human approval points, and clear failure handling so the workflow matches how your team actually operates.",
    icon: "workflow",
  },
  {
    id: "build",
    title: "Build & Integrate",
    tag: "04 · Implement",
    description:
      "I build around your existing tools — connecting inboxes, CRMs, spreadsheets, APIs, and internal systems — and test each step with realistic scenarios.",
    icon: "blocks",
  },
  {
    id: "improve",
    title: "Continuously Improve",
    tag: "05 · Iterate",
    description:
      "We review real usage together, refine prompts and rules, and expand automation only where it clearly helps your team and customers.",
    icon: "refresh",
  },
];
