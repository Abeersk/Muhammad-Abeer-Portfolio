import type {
  ChallengeDefinition,
  ChallengeId,
  IndustryId,
  IndustryProfile,
  SolutionCategory,
  SolutionDefinition,
  SolutionId,
} from "@/types/automation";

/**
 * Business Solutions Explorer content and deterministic rule tables.
 *
 * - Industries describe the visitor's context and provide industry-specific
 *   sample data used by personalized simulations.
 * - Challenges map to practical solution combinations, workflow steps, review
 *   checkpoints, and plain-language benefit copy.
 * - Solutions are templates with `{token}` placeholders filled from the chosen
 *   industry so recommendations stay relevant without any paid API.
 *
 * When a visitor chooses a unique/custom problem that does not map to a
 * predefined combination, the engine returns an honest discovery workflow
 * instead of inventing a technology recommendation.
 */
export const industries: readonly IndustryProfile[] = [
  {
    id: "ecommerce",
    label: "E-commerce & Retail",
    shortLabel: "E-commerce",
    tabLabel: "My E-commerce",
    icon: "shopping-bag",
    tone: "indigo",
    description: "Online stores, marketplaces, and retail teams",
    primaryChallengeIds: [
      "customer-support",
      "order-processing",
      "inventory-management",
      "email-communication",
    ],
    tokens: {
      industryPhrase: "e-commerce store",
      customerNoun: "customer",
      workExamples:
        "support requests, order changes, delivery questions, and return requests",
      systems:
        "the storefront, help desk, order system, and payment tools",
      documents: "order forms, supplier invoices, and return requests",
      knowledge:
        "shipping rules, return policies, catalog details, and product FAQs",
    },
    sample: {
      sourceLabel: "Sample storefront input",
      title: "Customer inquiry & order context",
      fields: [
        {
          label: "Customer message",
          value:
            "My order arrived with one item missing. Can you check whether the second parcel is still coming?",
          icon: "message-square",
          tone: "indigo",
        },
        {
          label: "Order snapshot",
          value: "ORD-4821 · split shipment · second parcel in transit",
          icon: "package-search",
        },
        {
          label: "Policy context",
          value: "Delivery & returns policy · sample excerpt",
          icon: "file-text",
        },
      ],
      note: "Illustrative storefront data. Real integrations are scoped around your actual tools.",
    },
    messageOpening: {
      withName: "I run {name}, an e-commerce business.",
      withoutName: "I run an e-commerce business.",
    },
    workflowRecipe: {
      requiredChallengeIds: ["customer-support", "order-processing"],
      steps: [
        {
          label: "Customer inquiry",
          description:
            "Receives the customer message with an order reference and delivery concern.",
          icon: "message-square",
          mode: "input",
        },
        {
          label: "AI intent detection",
          description:
            "Classifies the request as a delivery exception and identifies urgency.",
          icon: "brain-circuit",
          mode: "ai",
        },
        {
          label: "Order lookup & policy check",
          description:
            "Looks up order ORD-4821, sees the split shipment, and checks the returns policy.",
          icon: "package-search",
          mode: "automation",
        },
        {
          label: "Response draft",
          description:
            "Drafts a clear reply with the order status and next step.",
          icon: "pen-tool",
          mode: "ai",
        },
        {
          label: "Human approval when required",
          description:
            "Holds exceptions or policy-sensitive replies for a teammate before sending.",
          icon: "user-check",
          mode: "review",
        },
      ],
    },
  },
  {
    id: "real-estate",
    label: "Real Estate",
    shortLabel: "Real Estate",
    tabLabel: "My Real Estate",
    icon: "building",
    tone: "cyan",
    description: "Agencies, brokers, and property managers",
    primaryChallengeIds: [
      "lead-generation",
      "appointment-scheduling",
      "document-processing",
      "customer-support",
    ],
    tokens: {
      industryPhrase: "real estate business",
      customerNoun: "buyer or tenant",
      workExamples:
        "listing inquiries, viewing coordination, tenant requests, and document collection",
      systems:
        "the listing portal, CRM, calendars, and document storage",
      documents: "lease agreements, ID checks, and property disclosures",
      knowledge:
        "listing details, viewing rules, tenancy policies, and property FAQs",
    },
    sample: {
      sourceLabel: "Sample listing inquiry",
      title: "Buyer inquiry & listing context",
      fields: [
        {
          label: "Buyer message",
          value:
            "Is the 3-bedroom listing still available? I'd like to book a viewing this Saturday.",
          icon: "message-square",
          tone: "cyan",
        },
        {
          label: "Listing snapshot",
          value: "3 bed · 2 bath · sample listing · viewing slots open",
          icon: "house",
        },
        {
          label: "Agent note",
          value: "Buyer also asked about parking and viewing availability",
          icon: "clipboard-pen",
        },
      ],
      note: "Sample property and buyer details. No live listings or CRM records are queried.",
    },
    messageOpening: {
      withName: "I run {name}, a real estate business.",
      withoutName: "I work in real estate.",
    },
  },
  {
    id: "education",
    label: "Education & Training",
    shortLabel: "Education",
    tabLabel: "My Education Business",
    icon: "graduation-cap",
    tone: "violet",
    description: "Schools, bootcamps, tutors, and course providers",
    primaryChallengeIds: [
      "lead-generation",
      "email-communication",
      "appointment-scheduling",
      "document-processing",
    ],
    tokens: {
      industryPhrase: "education or training business",
      customerNoun: "learner",
      workExamples:
        "admissions questions, enrollment follow-ups, scheduling, and learner support",
      systems: "the admissions inbox, CRM, LMS, and calendar tools",
      documents: "enrollment forms, transcripts, and ID documents",
      knowledge:
        "course catalogs, fee schedules, admissions rules, and learner FAQs",
    },
    sample: {
      sourceLabel: "Sample admissions inquiry",
      title: "Learner question & program context",
      fields: [
        {
          label: "Learner message",
          value:
            "I'm interested in the evening data cohort. Can I get the fee schedule and installment options?",
          icon: "message-square",
          tone: "violet",
        },
        {
          label: "Program snapshot",
          value: "Evening cohort · 12 weeks · sample brochure",
          icon: "graduation-cap",
        },
        {
          label: "Policy excerpt",
          value: "Installment plan rules · sample admissions policy",
          icon: "file-text",
        },
      ],
      note: "Illustrative program and fee data. No student records are involved.",
    },
    messageOpening: {
      withName: "I run {name}, an education or training business.",
      withoutName: "I work in education and training.",
    },
  },
  {
    id: "healthcare",
    label: "Healthcare Administration",
    shortLabel: "Healthcare Admin",
    tabLabel: "My Healthcare Practice",
    icon: "stethoscope",
    tone: "emerald",
    description: "Clinics, practices, and care admin teams",
    primaryChallengeIds: [
      "appointment-scheduling",
      "document-processing",
      "data-entry-sync",
      "customer-support",
    ],
    tokens: {
      industryPhrase: "healthcare administration team",
      customerNoun: "patient",
      workExamples:
        "appointment requests, intake forms, reminders, and non-clinical admin questions",
      systems:
        "the scheduling system, patient admin inbox, and approved records tools",
      documents:
        "intake forms, referrals, and insurance administration documents",
      knowledge:
        "admin policies, preparation instructions, and approved patient FAQs",
    },
    sample: {
      sourceLabel: "Sample admin request",
      title: "Patient admin message & scheduling context",
      fields: [
        {
          label: "Request",
          value:
            "I need to reschedule my follow-up appointment and update my insurance details.",
          icon: "message-square",
          tone: "emerald",
        },
        {
          label: "Scheduling snapshot",
          value: "Follow-up visit · two sample slots open this week",
          icon: "calendar-clock",
        },
        {
          label: "Scope note",
          value: "Non-clinical admin workflow only · sample data",
          icon: "shield-check",
        },
      ],
      note: "Non-clinical sample data only. Clinical decisions stay with qualified professionals.",
    },
    messageOpening: {
      withName: "I work with {name}, a healthcare administration team.",
      withoutName: "I work in healthcare administration.",
    },
  },
  {
    id: "restaurants",
    label: "Restaurants & Hospitality",
    shortLabel: "Restaurants",
    tabLabel: "My Restaurant",
    icon: "utensils",
    tone: "amber",
    description: "Restaurants, cafés, caterers, and venues",
    primaryChallengeIds: [
      "appointment-scheduling",
      "inventory-management",
      "customer-support",
      "order-processing",
    ],
    tokens: {
      industryPhrase: "restaurant or hospitality business",
      customerNoun: "guest",
      workExamples:
        "reservation requests, private event inquiries, supplier orders, and guest questions",
      systems:
        "the booking system, POS, supplier spreadsheets, and shared inbox",
      documents: "supplier order sheets, event forms, and invoices",
      knowledge:
        "menus, booking policies, opening hours, and event FAQs",
    },
    sample: {
      sourceLabel: "Sample guest message",
      title: "Reservation inquiry & booking context",
      fields: [
        {
          label: "Guest message",
          value:
            "Do you have a table for six this Friday at 7pm? Two guests are vegetarian.",
          icon: "message-square",
          tone: "amber",
        },
        {
          label: "Booking snapshot",
          value: "Friday · 19:00 · sample waitlist and table map",
          icon: "calendar-clock",
        },
        {
          label: "Menu note",
          value: "Vegetarian options available · sample menu excerpt",
          icon: "chef-hat",
        },
      ],
      note: "Illustrative booking and menu details. No live reservation system is connected.",
    },
    messageOpening: {
      withName: "I run {name}, a restaurant or hospitality business.",
      withoutName: "I work in restaurants and hospitality.",
    },
  },
  {
    id: "manufacturing",
    label: "Manufacturing & Supply Chain",
    shortLabel: "Manufacturing",
    tabLabel: "My Manufacturing Business",
    icon: "factory",
    tone: "cyan",
    description: "Factories, wholesalers, and supply chain teams",
    primaryChallengeIds: [
      "inventory-management",
      "order-processing",
      "document-processing",
      "data-entry-sync",
      "reporting-analytics",
    ],
    tokens: {
      industryPhrase: "manufacturing operation",
      customerNoun: "supplier or distributor",
      workExamples:
        "supplier confirmations, stock checks, purchase orders, and production status updates",
      systems:
        "the ERP, procurement inbox, inventory sheets, and supplier portals",
      documents:
        "purchase orders, packing slips, and quality certificates",
      knowledge:
        "supplier terms, SKU specs, reorder rules, and QC procedures",
    },
    sample: {
      sourceLabel: "Sample supplier & stock input",
      title: "Production stock & supplier context",
      fields: [
        {
          label: "Supplier email",
          value:
            "We can dispatch the replacement bearings on Thursday. Please confirm the revised PO quantity.",
          icon: "mail",
          tone: "cyan",
        },
        {
          label: "Stock snapshot",
          value: "Bearing SKU · 14 units left · reorder point 20",
          icon: "package-search",
        },
        {
          label: "Order queue",
          value: "PO-204 · awaiting confirmation · sample record",
          icon: "clipboard-list",
        },
      ],
      note: "Sample supplier and stock records. No live ERP or supplier portal is contacted.",
    },
    messageOpening: {
      withName: "I run {name}, a manufacturing business.",
      withoutName: "I work in manufacturing and supply chain.",
    },
  },
  {
    id: "agriculture",
    label: "Agriculture",
    shortLabel: "Agriculture",
    tabLabel: "My Agriculture Business",
    icon: "sprout",
    tone: "emerald",
    description: "Farms, growers, aggregators, and agri-traders",
    primaryChallengeIds: [
      "inventory-management",
      "order-processing",
      "reporting-analytics",
      "email-communication",
      "data-entry-sync",
    ],
    tokens: {
      industryPhrase: "agriculture business",
      customerNoun: "buyer",
      workExamples:
        "buyer inquiries, harvest stock checks, cold-store lot tracking, and dispatch updates",
      systems:
        "the stock ledger, buyer inbox, order sheets, and logistics calendars",
      documents:
        "purchase orders, dispatch notes, and inspection certificates",
      knowledge:
        "pricing tiers, harvest calendars, packing standards, and delivery terms",
    },
    sample: {
      sourceLabel: "Sample farm operations input",
      title: "Harvest stock & buyer context",
      fields: [
        {
          label: "Buyer message",
          value:
            "Can you supply 40 crates of the current harvest next week? Please confirm grade and packing.",
          icon: "message-square",
          tone: "emerald",
        },
        {
          label: "Stock snapshot",
          value: "Current harvest · 62 crates · cool-store lot A-12 · sample data",
          icon: "boxes",
        },
        {
          label: "Operations note",
          value: "Rain expected Wednesday · harvest window may shift",
          icon: "sprout",
        },
      ],
      note: "Illustrative harvest and stock data. No live farm, weather, or logistics feed is connected.",
    },
    messageOpening: {
      withName: "I run {name}, an agriculture business.",
      withoutName: "I work in agriculture.",
    },
  },
  {
    id: "software-agency",
    label: "Software & Digital Agencies",
    shortLabel: "Software Agency",
    tabLabel: "My Digital Agency",
    icon: "code",
    tone: "violet",
    description: "Agencies, studios, and product teams",
    primaryChallengeIds: [
      "lead-generation",
      "knowledge-management",
      "email-communication",
      "reporting-analytics",
      "team-productivity",
    ],
    tokens: {
      industryPhrase: "software or digital agency",
      customerNoun: "client",
      workExamples:
        "inbound project briefs, discovery follow-ups, task updates, and client reporting",
      systems:
        "the CRM, project tracker, support inbox, and knowledge base",
      documents:
        "proposals, statements of work, and project briefs",
      knowledge:
        "service descriptions, process docs, case studies, and delivery checklists",
    },
    sample: {
      sourceLabel: "Sample inbound project brief",
      title: "Project inquiry & scoping context",
      fields: [
        {
          label: "Prospect message",
          value:
            "We need an internal portal that connects our CRM and support inbox, with an assistant for account notes.",
          icon: "message-square",
          tone: "violet",
        },
        {
          label: "Discovery summary",
          value: "B2B SaaS team · 12-person ops group · sample brief",
          icon: "file-text",
        },
        {
          label: "Qualification notes",
          value: "Budget range not yet confirmed · target start next month",
          icon: "clipboard-pen",
        },
      ],
      note: "Illustrative project brief. Real proposals still require direct discovery.",
    },
    messageOpening: {
      withName: "I run {name}, a software or digital agency.",
      withoutName: "I work at a software or digital agency.",
    },
  },
  {
    id: "professional-services",
    label: "Professional Services",
    shortLabel: "Professional Services",
    tabLabel: "My Services Firm",
    icon: "briefcase",
    tone: "indigo",
    description: "Consultancies, accountants, legal, and advisory firms",
    primaryChallengeIds: [
      "document-processing",
      "appointment-scheduling",
      "email-communication",
      "data-entry-sync",
      "knowledge-management",
    ],
    tokens: {
      industryPhrase: "professional services firm",
      customerNoun: "client",
      workExamples:
        "client intake, document collection, meeting preparation, and status reporting",
      systems:
        "the client portal, document storage, CRM, and billing tools",
      documents:
        "engagement letters, ID checks, statements, and compliance forms",
      knowledge:
        "service policies, onboarding checklists, and approved client FAQs",
    },
    sample: {
      sourceLabel: "Sample client onboarding input",
      title: "Client request & document checklist",
      fields: [
        {
          label: "Client message",
          value:
            "My latest statement is attached. Can we review it before Friday's virtual meeting?",
          icon: "message-square",
          tone: "indigo",
        },
        {
          label: "Document checklist",
          value: "Registration form ✓ · ID check pending · statement received ✓",
          icon: "clipboard-list",
        },
        {
          label: "Open item",
          value: "1 sample document still missing before onboarding review",
          icon: "file-search",
        },
      ],
      note: "Sample client and document details. Do not use real confidential data in demos.",
    },
    messageOpening: {
      withName: "I run {name}, a professional services firm.",
      withoutName: "I work in professional services.",
    },
  },
  {
    id: "startups",
    label: "Startups & Small Businesses",
    shortLabel: "Startup",
    tabLabel: "My Startup",
    icon: "rocket",
    tone: "amber",
    description: "Founders and lean teams wearing many hats",
    primaryChallengeIds: [
      "repetitive-tasks",
      "lead-generation",
      "email-communication",
      "knowledge-management",
      "team-productivity",
    ],
    tokens: {
      industryPhrase: "startup or small business",
      customerNoun: "customer",
      workExamples:
        "lead follow-ups, customer onboarding, support questions, and weekly reporting",
      systems:
        "the shared inbox, spreadsheets, calendar, and lightweight databases",
      documents: "proposals, onboarding forms, and simple supplier contracts",
      knowledge: "product notes, FAQs, pricing, and internal processes",
    },
    sample: {
      sourceLabel: "Sample startup workflow",
      title: "Founder request & manual ops context",
      fields: [
        {
          label: "Incoming request",
          value:
            "Can you set up a simple workflow for lead follow-ups and weekly customer updates?",
          icon: "message-square",
          tone: "amber",
        },
        {
          label: "Current setup",
          value: "Spreadsheet CRM + shared inbox + manual reminders",
          icon: "database",
        },
        {
          label: "Bottleneck note",
          value: "Follow-ups depend on one person remembering to send them",
          icon: "triangle-alert",
        },
      ],
      note: "Illustrative startup workflow. The right stack depends on tools you already use.",
    },
    messageOpening: {
      withName: "I'm building {name}, a startup or small business.",
      withoutName: "I'm working on a startup or small business.",
    },
  },
  {
    id: "other",
    label: "Other / Custom Business",
    shortLabel: "Custom Business",
    tabLabel: "My Custom Business",
    icon: "shapes",
    tone: "violet",
    description: "A project idea, personal workflow, or niche industry",
    primaryChallengeIds: [
      "repetitive-tasks",
      "customer-support",
      "lead-generation",
      "knowledge-management",
      "data-entry-sync",
    ],
    tokens: {
      industryPhrase: "business or project",
      customerNoun: "customer",
      workExamples:
        "your daily requests, handoffs, follow-ups, and recurring admin work",
      systems: "your inbox, spreadsheets, CRM, and internal tools",
      documents: "forms, agreements, requests, and reports",
      knowledge: "your process docs, FAQs, policies, and internal playbooks",
    },
    sample: {
      sourceLabel: "Sample custom workflow input",
      title: "Your workflow context",
      fields: [
        {
          label: "Current process",
          value:
            "Describe how the work starts, who touches it, and where it waits.",
          icon: "workflow",
          tone: "violet",
        },
        {
          label: "Systems involved",
          value: "Inbox, spreadsheets, internal tools, or a custom portal",
          icon: "database",
        },
        {
          label: "Main bottleneck",
          value: "List the delays, repeated questions, or manual handoffs",
          icon: "triangle-alert",
        },
      ],
      note: "No existing business is required — this preview starts with the workflow you describe.",
    },
    messageOpening: {
      withName: "I'm exploring {name}{customIndustryClause}.",
      withoutName: "I'm exploring a new business or project idea.",
    },
  },
];

export const challenges: readonly ChallengeDefinition[] = [
  {
    id: "repetitive-tasks",
    label: "Repetitive Manual Tasks",
    messageLabel: "repetitive manual tasks",
    description: "Copy-paste work, status updates, and recurring internal steps.",
    icon: "repeat",
    solutionIds: ["workflow-automation", "mcp-tool-integration"],
    workflowSteps: [
      {
        label: "Trigger detected",
        description:
          "A new row, form, message, or schedule starts the workflow.",
        icon: "zap",
        mode: "automation",
      },
      {
        label: "Business rules applied",
        description:
          "The workflow validates fields and follows the same steps every time.",
        icon: "workflow",
        mode: "rules",
      },
      {
        label: "Connected tools updated",
        description:
          "The result is written to the right system with a clear audit trail.",
        icon: "plug",
        mode: "automation",
      },
    ],
    reviewStep: {
      label: "Exception review",
      description:
        "Only unmatched or low-confidence cases wait for a person.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Recurring admin steps run consistently without copy-paste between {systems}.",
    outputTitle: "Workflow run summary & exception queue",
    outputExample:
      "Sample result: each new request is routed automatically, fields are validated, and records are updated in {systems}. Unmatched items wait in an exception queue with the reason attached.",
  },
  {
    id: "customer-support",
    label: "Customer Support",
    messageLabel: "customer support",
    description: "Repeated questions, slow first replies, and inconsistent answers.",
    icon: "headset",
    solutionIds: ["intelligent-customer-support", "rag-knowledge-assistants"],
    workflowSteps: [
      {
        label: "AI intent detection",
        description:
          "Classifies the request type and urgency from the {customer}'s message.",
        icon: "brain-circuit",
        mode: "ai",
      },
      {
        label: "Knowledge & policy lookup",
        description:
          "Retrieves relevant {knowledge} and the right account or order context.",
        icon: "search",
        mode: "automation",
      },
      {
        label: "Response draft",
        description:
          "Drafts a grounded reply in the team's tone with source notes attached.",
        icon: "pen-tool",
        mode: "ai",
      },
    ],
    reviewStep: {
      label: "Human approval when required",
      description:
        "Review drafts before sending when policy, refunds, or low confidence are involved.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Support answers become faster and more consistent, grounded in approved {knowledge}.",
    outputTitle: "Support reply draft ready for review",
    outputExample:
      "Sample result: the request is labelled and prioritized, relevant policy and account context are attached, and a reply draft cites the exact source. Sensitive exceptions wait for a human before sending.",
  },
  {
    id: "lead-generation",
    label: "Lead Generation & Qualification",
    messageLabel: "lead generation and qualification",
    description: "Unqualified enquiries, slow follow-ups, and missing CRM notes.",
    icon: "target",
    solutionIds: ["ai-agents", "crm-api-integrations"],
    workflowSteps: [
      {
        label: "Lead captured",
        description:
          "Captures an inbound enquiry from a form, email, or chat.",
        icon: "user-round",
        mode: "input",
      },
      {
        label: "Qualification check",
        description:
          "Applies agreed budget, timing, and fit questions consistently.",
        icon: "list-checks",
        mode: "rules",
      },
      {
        label: "CRM update & follow-up draft",
        description:
          "Summarizes the lead, prepares a CRM update, and drafts the next reply.",
        icon: "send",
        mode: "ai",
      },
    ],
    reviewStep: {
      label: "Sales owner approval",
      description:
        "A person approves outbound follow-ups and qualification decisions.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Every enquiry is captured and routed with consistent context before a person follows up.",
    outputTitle: "Qualified lead summary & follow-up draft",
    outputExample:
      "Sample result: the enquiry is summarized, missing qualification details are listed, a CRM record update is prepared for sync, and a follow-up message is ready for owner approval.",
  },
  {
    id: "appointment-scheduling",
    label: "Appointment Scheduling",
    messageLabel: "appointment scheduling",
    description: "Calendar back-and-forth, clashes, and missed reminders.",
    icon: "calendar-clock",
    solutionIds: ["custom-web-applications", "workflow-automation"],
    workflowSteps: [
      {
        label: "Request received",
        description:
          "Captures the service type, preferred time, and contact details.",
        icon: "calendar-clock",
        mode: "input",
      },
      {
        label: "Availability & rules check",
        description:
          "Checks calendars, buffers, and eligibility rules before offering slots.",
        icon: "workflow",
        mode: "rules",
      },
      {
        label: "Confirmation & reminder draft",
        description:
          "Holds or confirms the slot and prepares confirmation and reminder messages.",
        icon: "send",
        mode: "automation",
      },
    ],
    reviewStep: {
      label: "Staff confirmation",
      description:
        "Staff approve manual overrides or high-risk bookings.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Booking requests are checked against availability without repeated back-and-forth messages.",
    outputTitle: "Appointment options & confirmation draft",
    outputExample:
      "Sample result: the request is matched to available slots, buffer rules are applied, and a confirmation message with a reminder schedule is prepared for staff review.",
  },
  {
    id: "email-communication",
    label: "Email & Communication Management",
    messageLabel: "email and communication management",
    description: "Overloaded shared inboxes, slow triage, and missed replies.",
    icon: "mail",
    solutionIds: ["workflow-automation", "ai-agents"],
    workflowSteps: [
      {
        label: "Inbox message triaged",
        description:
          "Reads the subject and body and groups the message by request type.",
        icon: "mail",
        mode: "input",
      },
      {
        label: "Context gathered",
        description:
          "Pulls relevant history and {knowledge} needed to respond.",
        icon: "search",
        mode: "automation",
      },
      {
        label: "Reply or routing draft",
        description:
          "Drafts a reply or routes the thread to the right owner.",
        icon: "pen-tool",
        mode: "ai",
      },
    ],
    reviewStep: {
      label: "Review before send",
      description:
        "Outbound replies wait for approval unless a narrow, explicitly approved case is enabled for auto-send.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Shared inboxes are triaged consistently, with fewer messages waiting for the right owner.",
    outputTitle: "Triaged inbox item & reply draft",
    outputExample:
      "Sample result: the message is labelled, related context is attached, and either a grounded reply draft or an owner assignment is prepared. External sending always waits for approval in this demo.",
  },
  {
    id: "inventory-management",
    label: "Inventory Management",
    messageLabel: "inventory management",
    description: "Stockouts, expiry surprises, and manual spreadsheet checks.",
    icon: "package-search",
    solutionIds: ["workflow-automation", "analytics-dashboards"],
    workflowSteps: [
      {
        label: "Stock data loaded",
        description:
          "Collects stock, expiry, and reorder-point rows from the sample source.",
        icon: "boxes",
        mode: "input",
      },
      {
        label: "Expiry & stock rules applied",
        description:
          "Compares batches and quantities against fixed thresholds.",
        icon: "calendar-clock",
        mode: "rules",
      },
      {
        label: "Risk & restock list built",
        description:
          "Groups low-stock and expiry risks into a prioritized action list.",
        icon: "clipboard-list",
        mode: "automation",
      },
    ],
    reviewStep: {
      label: "Owner approval",
      description:
        "Purchase orders and write-offs require an owner's decision.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Inventory exceptions are surfaced consistently so the team acts on risks before they become stockouts or waste.",
    outputTitle: "Expiry risks & restock recommendations",
    outputExample:
      "Sample result: rows are classified as healthy, near-expiry, or out-of-stock; reorder quantities and markdown candidates are listed, and purchase orders wait for owner approval.",
  },
  {
    id: "order-processing",
    label: "Order Processing",
    messageLabel: "order processing",
    description: "Manual order checks, split shipments, and status requests.",
    icon: "shopping-cart",
    solutionIds: ["workflow-automation", "crm-api-integrations"],
    workflowSteps: [
      {
        label: "Order event received",
        description:
          "Captures a new order, change request, or status question.",
        icon: "shopping-cart",
        mode: "input",
      },
      {
        label: "Order lookup & validation",
        description:
          "Retrieves order details and checks status against policies.",
        icon: "package-search",
        mode: "automation",
      },
      {
        label: "Action or status draft",
        description:
          "Prepares the update, exception, or next step for the order.",
        icon: "clipboard-check",
        mode: "automation",
      },
    ],
    reviewStep: {
      label: "Exception approval",
      description:
        "Refunds, cancellations, and unusual order changes require human approval.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Order updates and exceptions are routed with complete context across {systems}.",
    outputTitle: "Order status summary & next action",
    outputExample:
      "Sample result: the order reference is matched to its shipment state, the missing step is identified, and a status update or exception task is prepared. Changes to orders or refunds wait for approval.",
  },
  {
    id: "document-processing",
    label: "Document Processing",
    messageLabel: "document processing",
    description: "Manual re-keying, slow review, and unstructured files.",
    icon: "file-text",
    solutionIds: ["document-intelligence", "human-in-the-loop-approval"],
    workflowSteps: [
      {
        label: "Document received",
        description:
          "Accepts a sample {documents} file from a designated channel.",
        icon: "file-text",
        mode: "input",
      },
      {
        label: "Fields & clauses extracted",
        description:
          "Extracts key fields and highlights uncertain values for checking.",
        icon: "scan-text",
        mode: "ai",
      },
      {
        label: "Structured summary drafted",
        description:
          "Creates a searchable summary linked to the source page.",
        icon: "file-check",
        mode: "automation",
      },
    ],
    reviewStep: {
      label: "Human verification",
      description:
        "A person verifies extracted values before they update {systems}.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Documents become searchable, structured records instead of manual re-keying and email attachments.",
    outputTitle: "Structured document summary",
    outputExample:
      "Sample result: dates, names, totals, and key clauses are extracted from a sample file with page references. Low-confidence fields are highlighted, and nothing is written to {systems} until a person verifies it.",
  },
  {
    id: "knowledge-management",
    label: "Knowledge Management",
    messageLabel: "knowledge management",
    description: "Scattered answers, outdated docs, and repeated internal questions.",
    icon: "library",
    solutionIds: ["rag-knowledge-assistants", "mcp-tool-integration"],
    workflowSteps: [
      {
        label: "Question or search received",
        description:
          "Captures what the team member or {customer} is trying to find.",
        icon: "library",
        mode: "input",
      },
      {
        label: "Approved sources searched",
        description:
          "Retrieves relevant passages from approved {knowledge} sources.",
        icon: "search",
        mode: "automation",
      },
      {
        label: "Cited answer composed",
        description:
          "Writes a concise answer that cites the exact excerpts used.",
        icon: "book-open-check",
        mode: "ai",
      },
    ],
    reviewStep: {
      label: "Source owner review",
      description:
        "Sensitive or ambiguous answers are escalated to the content owner.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Teams find answers in approved {knowledge} faster, with citations instead of guesswork.",
    outputTitle: "Grounded answer with source citations",
    outputExample:
      "Sample result: the question is answered only from retrieved passages, each statement is tied to a source excerpt, and gaps in the knowledge base are flagged for the content owner.",
  },
  {
    id: "reporting-analytics",
    label: "Reporting & Analytics",
    messageLabel: "reporting and analytics",
    description: "Manual spreadsheets, inconsistent numbers, and slow reporting.",
    icon: "chart",
    solutionIds: ["analytics-dashboards", "workflow-automation"],
    workflowSteps: [
      {
        label: "Data sources connected",
        description: "Reads sample data from {systems} on a schedule.",
        icon: "database",
        mode: "input",
      },
      {
        label: "Metrics computed",
        description:
          "Calculates consistent totals and comparisons using agreed definitions.",
        icon: "chart",
        mode: "rules",
      },
      {
        label: "Dashboard & digest updated",
        description:
          "Refreshes the dashboard and prepares a plain-language summary.",
        icon: "clipboard-list",
        mode: "automation",
      },
    ],
    reviewStep: {
      label: "Owner review",
      description:
        "Leads review anomalies and decide what action to take.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Leaders get one consistent view of {workExamples} instead of manual spreadsheet consolidation.",
    outputTitle: "Weekly operations digest",
    outputExample:
      "Sample result: a dashboard refreshes from the sample dataset with consistent metric definitions, and a short digest highlights changes, anomalies, and questions for the owner to review.",
  },
  {
    id: "data-entry-sync",
    label: "Data Entry & Synchronization",
    messageLabel: "data entry and synchronization",
    description: "Duplicate records, re-typing between tools, and sync errors.",
    icon: "refresh",
    solutionIds: ["crm-api-integrations", "workflow-automation"],
    workflowSteps: [
      {
        label: "Source change captured",
        description:
          "Detects a new or updated record in the source system.",
        icon: "refresh",
        mode: "input",
      },
      {
        label: "Fields mapped & validated",
        description:
          "Maps fields to the destination schema and validates required values.",
        icon: "workflow",
        mode: "rules",
      },
      {
        label: "Sync written with audit log",
        description:
          "Prepares the record write across {systems} with a traceable log.",
        icon: "plug",
        mode: "automation",
      },
    ],
    reviewStep: {
      label: "Exception review",
      description:
        "Conflicts and validation failures wait for a person instead of being forced through.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Records stay consistent across {systems} without staff re-typing the same information.",
    outputTitle: "Synchronization preview & exception list",
    outputExample:
      "Sample result: a sample record is mapped from source to destination, validated, and prepared for a write with an audit entry. Duplicate or incomplete records are placed in an exception queue for review.",
  },
  {
    id: "crm-integration",
    label: "CRM & Existing Software Integration",
    messageLabel: "CRM and existing software integration",
    description: "Disconnected tools, missing customer context, and manual updates.",
    icon: "plug",
    solutionIds: ["crm-api-integrations", "mcp-tool-integration"],
    workflowSteps: [
      {
        label: "Trigger captured",
        description:
          "A form, call, email, or order event starts the workflow.",
        icon: "webhook",
        mode: "input",
      },
      {
        label: "CRM data read or enriched",
        description:
          "Looks up the contact or company and enriches missing context.",
        icon: "database",
        mode: "automation",
      },
      {
        label: "CRM action prepared",
        description:
          "Builds a validated record update with an audit note.",
        icon: "plug",
        mode: "automation",
      },
    ],
    reviewStep: {
      label: "Owner approval",
      description:
        "Sensitive record merges or pipeline stage changes require confirmation.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Customer context follows the request across {systems} instead of living in separate tabs.",
    outputTitle: "CRM update preview",
    outputExample:
      "Sample result: an incoming enquiry is matched to a contact, missing fields are proposed for enrichment, and a CRM update preview is shown. The write waits for owner approval before it reaches the live CRM.",
  },
  {
    id: "team-productivity",
    label: "Internal Team Productivity",
    messageLabel: "internal team productivity",
    description: "Lost handoffs, status-chasing, and repetitive internal requests.",
    icon: "users",
    solutionIds: ["workflow-automation", "mcp-tool-integration"],
    workflowSteps: [
      {
        label: "Request or handoff logged",
        description:
          "Captures an internal request, approval, or recurring team task.",
        icon: "clipboard-list",
        mode: "input",
      },
      {
        label: "Context assembled",
        description:
          "Collects relevant records, documents, and status from {systems}.",
        icon: "database",
        mode: "automation",
      },
      {
        label: "Owner notified & task prepared",
        description:
          "Routes the task with a summary and a clear next action.",
        icon: "send",
        mode: "automation",
      },
    ],
    reviewStep: {
      label: "Task owner review",
      description:
        "The assigned owner approves or edits the proposed action.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "Internal requests stop getting lost in chat threads and arrive with the context needed to act.",
    outputTitle: "Internal task brief & routing preview",
    outputExample:
      "Sample result: an internal request is summarized with links to the relevant records, assigned to the right owner, and prepared as a draft task. The owner confirms before anything is updated.",
  },
  {
    id: "custom-challenge",
    label: "Custom Business Challenges",
    messageLabel: "a custom business challenge",
    description: "Something unique — describe it and we'll scope it honestly.",
    icon: "puzzle",
    solutionIds: [],
    workflowSteps: [
      {
        label: "Discovery conversation",
        description:
          "Talk through how the work happens today and where it breaks down.",
        icon: "message-circle",
        mode: "input",
      },
      {
        label: "Process map & data check",
        description:
          "Document the steps, handoffs, systems, and data available.",
        icon: "workflow",
        mode: "rules",
      },
      {
        label: "Opportunity shortlist",
        description:
          "Compare AI, automation, and conventional software options honestly.",
        icon: "lightbulb",
        mode: "automation",
      },
    ],
    reviewStep: {
      label: "Scope review",
      description:
        "You approve the recommended scope before any build begins.",
      icon: "user-check",
      mode: "review",
    },
    improvement:
      "The right next step is based on your actual workflow, not a forced AI recommendation.",
    outputTitle: "Discovery brief & next-step options",
    outputExample:
      "Sample result: the current workflow is mapped, bottlenecks and data constraints are listed, and a short set of practical options — including non-AI approaches — is prepared for a working session.",
  },
];

export const solutions: readonly SolutionDefinition[] = [
  {
    id: "ai-agents",
    title: "AI Agents",
    category: "ai",
    icon: "bot",
    problem:
      "Your team is manually handling {workExamples}, so follow-ups and decisions depend on who is available.",
    howItWorks:
      "An agent receives a request, decides which approved tools or data it needs, takes bounded actions, and escalates uncertain cases to a person.",
    automated: [
      "Intake and triage for {workExamples}",
      "Approved lookups and step-by-step follow-ups",
      "Draft replies and internal summaries",
    ],
    humanApproval: [
      "Outbound messages and customer commitments",
      "Refunds, approvals, or record changes outside agreed limits",
    ],
    benefits: [
      "More consistent handling of routine requests",
      "Fewer dropped handoffs across {systems}",
    ],
    technologies: [
      "TypeScript or Python agent service",
      "Structured tool calling and outputs",
      "Guardrails and audit logging",
    ],
  },
  {
    id: "multi-agent-workflows",
    title: "Multi-Agent Workflows",
    category: "ai",
    icon: "network",
    problem:
      "Several steps in {workExamples} need different skills, data access, or review rules, and one general assistant becomes hard to control.",
    howItWorks:
      "Small specialised agents handle focused roles — such as intake, research, drafting, or checking — and pass structured results through an orchestrated workflow with shared limits.",
    automated: [
      "Splitting complex requests into focused steps",
      "Parallel research or verification where safe",
      "Consistent handoffs between specialised agents",
    ],
    humanApproval: [
      "Final decisions or outputs that affect customers",
      "Any action touching money, records, or external systems",
    ],
    benefits: [
      "Clearer separation of responsibilities",
      "Easier testing and improvement of individual steps",
    ],
    technologies: [
      "Workflow orchestration layer",
      "Typed shared state and tool contracts",
      "Evaluation traces and failure fallbacks",
    ],
  },
  {
    id: "workflow-automation",
    title: "Workflow Automation",
    category: "automation",
    icon: "workflow",
    problem:
      "Recurring steps in {workExamples} are copied between tools by hand, so work stalls and small errors slip through.",
    howItWorks:
      "Triggers, validation rules, and scheduled jobs move data through a fixed sequence. Deterministic automation is used wherever a rule is enough — AI is added only where judgement is genuinely needed.",
    automated: [
      "Triggers, routing, reminders, and status updates",
      "Field validation and deterministic business rules",
      "Draft updates across {systems} with an audit trail",
    ],
    humanApproval: [
      "Exceptions, unmatched records, and rule conflicts",
      "Any irreversible or high-impact action",
    ],
    benefits: [
      "Consistent execution without copy-paste work",
      "Clear ownership when something needs attention",
    ],
    technologies: [
      "Next.js / Node.js workflow services",
      "Queue or scheduled job runner",
      "Webhook and API integrations",
    ],
  },
  {
    id: "rag-knowledge-assistants",
    title: "RAG Knowledge Assistants",
    category: "ai",
    icon: "book-open-check",
    problem:
      "Answers about {knowledge} are scattered across documents and people, leading to slow replies and inconsistent guidance.",
    howItWorks:
      "Approved documents are chunked, indexed, and retrieved per question. The assistant answers only from retrieved passages and shows citations so every claim can be checked.",
    automated: [
      "Search across approved {knowledge}",
      "Passage selection and cited answer drafting",
      "Gap flags when the source material does not answer the question",
    ],
    humanApproval: [
      "Final policy or eligibility decisions",
      "Updating source documents or resolving conflicting guidance",
    ],
    benefits: [
      "Answers grounded in approved sources",
      "Faster access to {knowledge} with visible references",
    ],
    technologies: [
      "Document ingestion pipeline",
      "Vector or hybrid retrieval",
      "Citation checks and access controls",
    ],
  },
  {
    id: "intelligent-customer-support",
    title: "Intelligent Customer Support",
    category: "ai",
    icon: "headset",
    problem:
      "{Customer} messages about {workExamples} arrive faster than the team can read, classify, and answer consistently.",
    howItWorks:
      "Each message is classified, matched with approved {knowledge} and order/account context, and turned into a draft reply. Sensitive cases are routed to a person with the full context attached.",
    automated: [
      "Intent and urgency classification",
      "Context and policy lookup",
      "Grounded reply drafts and suggested routing",
    ],
    humanApproval: [
      "Refunds, exceptions, and policy-sensitive replies",
      "Any reply the team chooses to keep in review-first mode",
    ],
    benefits: [
      "Faster, more consistent first-response drafts",
      "Complete context attached before a person replies",
    ],
    technologies: [
      "Help desk or inbox integration",
      "Retrieval over approved {knowledge}",
      "Human-in-the-loop review queue",
    ],
  },
  {
    id: "crm-api-integrations",
    title: "CRM & API Integrations",
    category: "integration",
    icon: "plug",
    problem:
      "Customer and order data lives in separate tools, so staff re-type the same details and context gets lost between {systems}.",
    howItWorks:
      "A small integration service listens for changes, maps and validates fields, and syncs records through official APIs. Conflicts and validation failures go to an exception queue instead of being forced through.",
    automated: [
      "Field mapping, validation, and deduplication checks",
      "Record sync across {systems} with an audit log",
      "Retry and failure notifications",
    ],
    humanApproval: [
      "Record merges and pipeline stage changes",
      "Conflicting or incomplete records",
    ],
    benefits: [
      "One reliable source of truth across tools",
      "Less manual data entry and fewer sync surprises",
    ],
    technologies: [
      "REST / GraphQL API adapters",
      "Webhook handlers and idempotent jobs",
      "Sync logs and exception queue",
    ],
  },
  {
    id: "mcp-tool-integration",
    title: "MCP Tool Integration",
    category: "integration",
    icon: "cable",
    problem:
      "Assistants and automations need controlled access to internal tools and data without one-off scripts for every system.",
    howItWorks:
      "Approved capabilities are exposed through MCP-style tool interfaces with clear inputs, permissions, and logging. Agents and workflows call the same governed tools instead of embedding credentials or custom glue code.",
    automated: [
      "Read-only lookups across {systems}",
      "Standardised tool calls from agents and workflows",
      "Permission checks and call logging",
    ],
    humanApproval: [
      "Write actions such as updates, sends, or deletions",
      "Changes to tool permissions or data scopes",
    ],
    benefits: [
      "Reusable, governed connections between AI and existing tools",
      "Easier debugging through consistent tool contracts",
    ],
    technologies: [
      "MCP server or tool gateway",
      "Scoped tokens and allow-lists",
      "Structured schemas and audit logs",
    ],
  },
  {
    id: "custom-web-applications",
    title: "Custom Web Applications",
    category: "software",
    icon: "laptop",
    problem:
      "Off-the-shelf forms and calendars don't fit your booking, intake, or client portal process for {industryPhrase}.",
    howItWorks:
      "A focused web application gives your team and {customer} one guided interface, backed by the rules and records your workflow needs — with automation attached only where it adds value.",
    automated: [
      "Guided intake, validation, and status tracking",
      "Calendar, notification, and dashboard wiring",
      "Role-based views for staff and {customer}",
    ],
    humanApproval: [
      "Booking overrides, cancellations, or exceptions",
      "Changes to availability or customer-facing terms",
    ],
    benefits: [
      "A process shaped around your operation instead of a generic tool",
      "Cleaner data capture and fewer manual handoffs",
    ],
    technologies: [
      "Next.js + TypeScript",
      "PostgreSQL or managed database",
      "Auth, audit logs, and API integrations",
    ],
  },
  {
    id: "analytics-dashboards",
    title: "Analytics Dashboards",
    category: "software",
    icon: "chart",
    problem:
      "Reporting on {workExamples} means manually combining spreadsheets, so numbers arrive late and definitions drift.",
    howItWorks:
      "Data is pulled from {systems} on a schedule, cleaned, and calculated with agreed metric definitions. The dashboard highlights changes and anomalies and prepares a short digest — no AI is required for the calculations.",
    automated: [
      "Scheduled collection from {systems}",
      "Deterministic metric calculations and comparisons",
      "Dashboard refresh and plain-language digest",
    ],
    humanApproval: [
      "Decisions taken from anomalies or trends",
      "Changes to metric definitions or data sources",
    ],
    benefits: [
      "One consistent view instead of manual spreadsheet merges",
      "Quicker visibility into exceptions and operational trends",
    ],
    technologies: [
      "ETL or scheduled data jobs",
      "SQL / analytics store",
      "Dashboard UI with access controls",
    ],
  },
  {
    id: "document-intelligence",
    title: "Document Intelligence",
    category: "hybrid",
    icon: "scan-text",
    problem:
      "Information in {documents} is locked in files, so staff re-key values and search through attachments by hand.",
    howItWorks:
      "Documents are read with extraction models, key fields and clauses are linked back to their source page, and uncertain values are highlighted for human verification before anything is saved.",
    automated: [
      "Text and field extraction from {documents}",
      "Checklist matching and missing-item detection",
      "Structured summaries with page references",
    ],
    humanApproval: [
      "Verification of extracted values before saving",
      "Any decision based on ambiguous or low-confidence fields",
    ],
    benefits: [
      "Searchable, structured records instead of file folders",
      "Less manual re-keying with visible source references",
    ],
    technologies: [
      "OCR and document parsing",
      "Structured extraction with confidence checks",
      "Review UI and records integration",
    ],
  },
  {
    id: "human-in-the-loop-approval",
    title: "Human-in-the-loop Approval Systems",
    category: "hybrid",
    icon: "shield-check",
    problem:
      "Automated steps in {workExamples} still need a person to approve exceptions, verify extracted data, or sign off on customer-facing actions.",
    howItWorks:
      "Actions are staged with the context a reviewer needs, routed to the right owner, and only released after explicit approval. Every decision and edit is logged.",
    automated: [
      "Review queue creation and owner routing",
      "Context summaries and change previews",
      "Decision logging and reminders",
    ],
    humanApproval: [
      "Approving, editing, or rejecting staged actions",
      "Escalations and policy exceptions",
    ],
    benefits: [
      "Automation stays accountable without slowing every routine step",
      "Clear audit trail for sensitive changes",
    ],
    technologies: [
      "Approval workflow engine",
      "Role-based review queue",
      "Immutable audit events",
    ],
  },
  {
    id: "custom-software-solutions",
    title: "Custom Software Solutions",
    category: "software",
    icon: "blocks",
    problem:
      "Your {industryPhrase} workflow does not fit an off-the-shelf product, and spreadsheets plus manual workarounds have become the real system.",
    howItWorks:
      "We map the process first, then build only the software that removes the bottleneck — often a mix of a focused web app, deterministic automation, integrations, and AI only where it clearly helps.",
    automated: [
      "Workflow-specific forms, rules, and status tracking",
      "Integrations with {systems}",
      "Targeted AI or document steps where rules are not enough",
    ],
    humanApproval: [
      "Scope, priorities, and changes to business rules",
      "Sensitive actions identified during workflow design",
    ],
    benefits: [
      "Software shaped around how your team actually works",
      "A clear path from manual process to maintainable system",
    ],
    technologies: [
      "Next.js, TypeScript, and Tailwind CSS",
      "Managed database and background jobs",
      "API integrations and observability",
    ],
  },
];

export const IND_CUSTOM_OTHER = "Other / Custom Business";

export const industryById: Readonly<Record<IndustryId, IndustryProfile>> =
  Object.fromEntries(industries.map((industry) => [industry.id, industry])) as Record<
    IndustryId,
    IndustryProfile
  >;

export const challengeById: Readonly<Record<ChallengeId, ChallengeDefinition>> =
  Object.fromEntries(challenges.map((challenge) => [challenge.id, challenge])) as Record<
    ChallengeId,
    ChallengeDefinition
  >;

export const solutionById: Readonly<Record<SolutionId, SolutionDefinition>> =
  Object.fromEntries(solutions.map((solution) => [solution.id, solution])) as Record<
    SolutionId,
    SolutionDefinition
  >;

export const solutionCategoryLabels: Readonly<Record<SolutionCategory, string>> = {
  ai: "AI",
  automation: "Automation",
  integration: "Integration",
  software: "Software",
  hybrid: "AI + automation",
};

/** UI copy for the Business Solutions Explorer modal and summary card. */
export const businessExplorerCopy = {
  eyebrow: "BUSINESS SOLUTIONS EXPLORER",
  heading: "Explore Solutions for Your Business",
  subtitle:
    "Tell me a little about your business and the challenges you want to solve.",
  steps: {
    business: "What kind of business do you run?",
    challenges: "What challenges are you facing?",
    solutions: "Explore Possible Solutions",
  },
  stepIndicatorLabel: "Explorer progress",
  stepNames: ["Business", "Challenges", "Solutions"],
  businessNameLabel: "Business name",
  businessNameOptional: "Optional",
  businessNamePlaceholder: "e.g. Northstar Outdoor Co.",
  customIndustryLabel: "Tell me about your industry or project",
  customIndustryPlaceholder: "e.g. A community repair café, a research lab, or a personal workflow",
  industryRequiredError: "Choose the option that fits best to continue.",
  customIndustryRequiredError:
    "Add a short description of your industry, project, or workflow.",
  challengeHint:
    "Select all that apply. Common challenges for your selection are marked; optional context below helps tailor the preview.",
  detailsLabel:
    "Describe your current workflow, business problem or anything you would like to improve.",
  detailsOptional: "Optional",
  detailsPlaceholder:
    "e.g. Enquiries arrive by email and Instagram, then get copied into a spreadsheet. Quotes take two days because pricing lives in three documents...",
  noBusinessNote:
    "No existing business yet? Pick Other / Custom Business and describe the project idea or personal workflow you have in mind.",
  challengeRequiredError:
    "Select at least one challenge so the preview has something practical to work with.",
  contextualLabel: "Common",
  selectedCountSingular: "selected",
  selectedCountPlural: "selected",
  backLabel: "Back",
  nextLabel: "Continue to Challenges",
  exploreLabel: "Explore Solutions",
  editLabel: "Edit details",
  closeLabel: "Close",
  previewCtaLabel: "Preview My Automation",
  previewCtaNote:
    "Creates a temporary interactive preview. Nothing is saved or sent until you choose to contact me.",
  loadingLabel: "Building your preview…",
  recommendationEyebrow: "Based on your selections",
  primaryFitLabel: "Primary recommendation",
  supportingFitLabel: "Supporting layer",
  solutionProblemLabel: "Problem addressed",
  solutionHowLabel: "How it works",
  solutionAutomatedLabel: "What could be automated",
  solutionApprovalLabel: "Needs human approval",
  solutionBenefitsLabel: "Potential benefits",
  solutionTechLabel: "Relevant technologies",
  noAiNote:
    "Recommendations favour rules, integrations, or conventional software where they solve the problem more simply. AI is suggested only where judgement or language adds real value.",
  discoveryTitle: "Let's start with discovery, not a forced AI pitch",
  discoveryDescription:
    "Your combination looks unique or does not map cleanly to a predefined workflow. Rather than inventing a solution, the honest next step is a short discovery process to understand the process, data, and constraints first.",
  discoverySteps: [
    {
      title: "Map the current workflow",
      description:
        "Walk through how work starts, who touches it, and where it waits or gets re-keyed.",
    },
    {
      title: "Check data & systems",
      description:
        "Review what tools, access, and data quality exist before choosing any technology.",
    },
    {
      title: "Shortlist practical options",
      description:
        "Compare conventional software, automation, and AI approaches with trade-offs stated plainly.",
    },
    {
      title: "Scope a small first step",
      description:
        "Agree on a focused prototype or process change that can be tested before a larger build.",
    },
  ],
  discoveryPreviewTitle: "Discovery-first workflow preview",
  discoveryPreviewNote:
    "The personalized preview will demonstrate a discovery workflow with sample inputs instead of pretending a ready-made AI solution exists.",
  summaryEyebrow: "✦ YOUR BUSINESS REQUIREMENTS",
  summaryIndustryLabel: "Industry",
  summaryBusinessLabel: "Business",
  summaryChallengesLabel: "Challenges",
  summarySolutionLabel: "Suggested Solution",
  summaryWorkflowLabel: "Proposed Workflow",
  summaryEditLabel: "Edit Requirements",
  summaryRemoveLabel: "Remove",
  summaryDiscoverySolution: "Discovery-first workflow (no technology prescribed yet)",
  summaryDiscoveryWorkflow:
    "Map process → Check data & systems → Shortlist options → Scope first step",
  messageConflictTitle: "Keep your current message?",
  messageConflictDescription:
    "Your message was left untouched. Would you like to replace it with the suggested business message, or keep what you already wrote?",
  messageConflictKeepLabel: "Keep My Message",
  messageConflictReplaceLabel: "Use Suggested Message",
  contactNotesLabel: "Workflow notes",
} as const;
