import type { Project, ProjectsContent } from "@/types/portfolio";

/**
 * Featured projects from reference.html (lines 880-1000, 1868-1872, 2121-2124).
 *
 * Link policy (PROJECT_PLAN.md B4):
 * - reference.html pointed every "repository" link at a profile root and left
 *   demo URLs empty;
 * - Book-PAI and Hackathon 3 URLs below were supplied by the owner from
 *   https://my-portfolio-223.vercel.app/ and verified before use;
 * - the remaining projects stay `null` until verified URLs are supplied, and
 *   the UI renders truthful pending states instead of invented links.
 */
export const projects = [
  {
    id: "bookpai",
    cardTitle: "Book-PAI",
    modalTitle: "Book-PAI",
    status: "Completed",
    statusTone: "emerald",
    categoryTag: "AI / RAG",
    categoryTone: "purple",
    categories: ["ai", "fullstack"],
    description:
      "Physical AI & Humanoid Robotics book built with Spec-Kit/Docusaurus and an embedded Qdrant RAG assistant.",
    tags: ["Next.js", "Qdrant", "Agent SDK"],
    techKeywords: [
      "nextjs",
      "qdrant",
      "agentsdk",
      "rag",
      "docusaurus",
      "tailwind",
    ],
    flowLabel: "SPEC → EMBED → QDRANT",
    flowTone: "cyan",
    progressWidth: "4/5",
    progressGradient: "indigo-cyan-emerald",
    previewIcon: "book-open",
    previewTone: "purple",
    overview:
      "A physical AI & humanoid robotics book platform structured with Spec-Kit and Docusaurus, paired with an embedded Qdrant RAG assistant.",
    problem:
      "Readers exploring robotics and physical AI often struggle to find quick, context-specific answers inside long static documentation.",
    solution:
      "Combined structured Docusaurus content with a Qdrant-backed vector retrieval flow and OpenAI Agent SDK to let readers query chapters directly.",
    features: [
      "Spec-Kit structured book chapters",
      "Qdrant vector database indexing",
      "Context-grounded RAG Q&A assistant",
      "Next.js & Tailwind responsive UI",
    ],
    tech: ["Next.js", "Qdrant", "OpenAI Agent SDK", "Docusaurus", "Tailwind CSS"],
    workflow: ["Docs Markdown", "Embeddings", "Qdrant Vector DB", "RAG Agent", "Reader UI"],
    workflowNotes: [
      "Source chapters provide the knowledge base.",
      "Text chunks become numerical vectors.",
      "Qdrant retrieves related chunks for a sample query.",
      "The RAG agent uses retrieved context.",
      "Reader sees the contextual response.",
    ],
    visualization: "layers",
    hasRagUniverse: true,
    repoUrl: "https://github.com/Abeersk/Book-PAI",
    demoUrl: "https://book-pai.vercel.app/",
  },
  {
    id: "hackathon3",
    cardTitle: "Hackathon 3",
    modalTitle: "Hackathon 3 E-Commerce",
    status: "Completed",
    statusTone: "emerald",
    categoryTag: "Full-Stack",
    categoryTone: "blue",
    categories: ["fullstack"],
    description:
      "Responsive e-commerce web app using Next.js 14, Sanity CMS, SweetAlert2, and persistent localStorage cart state.",
    tags: ["Next.js", "Sanity", "JavaScript"],
    techKeywords: ["nextjs", "sanity", "javascript", "cart", "tailwind"],
    flowLabel: "SANITY → NEXT.JS → CART",
    flowTone: "blue",
    progressWidth: "3/4",
    progressGradient: "blue-indigo",
    previewIcon: "layers",
    previewTone: "blue",
    overview:
      "A responsive e-commerce web application built during Hackathon 3 with dynamic CMS product management and persistent shopping cart behavior.",
    problem:
      "Needed a fast, manageable storefront where product catalogs could be updated without modifying frontend code.",
    solution:
      "Integrated Sanity CMS for dynamic product data with Next.js 14 frontend views, SweetAlert2 feedback, and localStorage cart persistence.",
    features: [
      "Dynamic Sanity CMS catalog",
      "Persistent localStorage cart",
      "SweetAlert2 user notifications",
      "Mobile-first responsive layout",
    ],
    tech: ["Next.js 14", "Sanity CMS", "JavaScript", "Tailwind CSS", "SweetAlert2"],
    workflow: ["Sanity Studio", "API Fetch", "Next.js UI", "localStorage Cart"],
    workflowNotes: [
      "Catalog entries are managed in Sanity.",
      "The app fetches product data through the API.",
      "Next.js renders the storefront.",
      "The shopping cart persists locally in the browser.",
    ],
    visualization: "layers",
    hasRagUniverse: false,
    repoUrl: "https://github.com/Abeersk/Hackathon_3",
    demoUrl: "https://hackathon-3-gtzu.vercel.app",
  },
  {
    id: "autonomous",
    cardTitle: "Autonomous-FTEs",
    modalTitle: "Autonomous-FTEs",
    status: "In Development",
    statusTone: "amber",
    categoryTag: "MCP / Agents",
    categoryTone: "emerald",
    categories: ["ai"],
    description:
      "Digital FTE social and email automation framework powered by OpenAI Agents SDK, MCP, and AI CLI workflows.",
    tags: ["OpenAI", "MCP", "Python"],
    techKeywords: ["openai", "mcp", "python", "cli", "automation"],
    flowLabel: "TRIGGER → AGENT → MCP",
    flowTone: "emerald",
    progressWidth: "4/5",
    progressGradient: "emerald-cyan",
    previewIcon: "bot",
    previewTone: "emerald",
    overview:
      "A digital FTE automation framework exploring social and email task automation via OpenAI Agents SDK, MCP servers, and AI CLI workflows.",
    problem:
      "Routine email triage and repetitive content operations consume hours of manual developer and founder time.",
    solution:
      "Designing modular MCP-connected Python tools orchestrated by OpenAI Agents SDK to prepare drafts, route tasks, and automate workflows safely.",
    features: [
      "Modular MCP tool architecture",
      "OpenAI Agents SDK orchestration",
      "CLI-driven automation scripts",
      "Container-ready Python setup",
    ],
    tech: ["OpenAI Agents SDK", "MCP", "Python", "FastAPI", "Docker"],
    workflow: ["Trigger", "Agent Planner", "MCP Server", "Tool Action", "Log / Review"],
    workflowNotes: [
      "An incoming task starts the workflow.",
      "The agent plans which tool to use.",
      "MCP exposes the structured tool call.",
      "The chosen tool performs the requested action.",
      "Output is logged for review.",
    ],
    visualization: "circuit",
    hasRagUniverse: false,
    repoUrl: null,
    demoUrl: null,
  },
  {
    id: "mcplab",
    cardTitle: "MCP Server Engineering",
    modalTitle: "MCP Server Engineering",
    status: "In Development",
    statusTone: "amber",
    categoryTag: "MCP / Cloud",
    categoryTone: "indigo",
    categories: ["ai", "fullstack"],
    description:
      "I am building a remote MCP server on Cloudflare Workers with typed tools, Workers KV note storage, resources, and prompts.",
    tags: ["TypeScript", "Cloudflare Workers", "MCP SDK"],
    techKeywords: [
      "mcp",
      "typescript",
      "cloudflare",
      "workers",
      "zod",
      "kv",
      "streamable http",
      "resources",
      "prompts",
    ],
    flowLabel: "CLIENT → /MCP → NOTES",
    flowTone: "indigo",
    progressWidth: "3/4",
    progressGradient: "purple-indigo",
    previewIcon: "plug",
    previewTone: "cyan",
    overview:
      "I am building a remote MCP server on Cloudflare Workers that exposes typed tools, note resources, and a reusable summarization prompt to MCP clients. The server uses Streamable HTTP, request-scoped server instances, and Workers KV storage for persistent notes.",
    problem:
      "MCP clients need a remote server that validates requests cleanly, persists data, and exposes useful tools, resources, and prompts without sharing state between requests.",
    solution:
      "I implemented a Streamable HTTP endpoint at /mcp on Cloudflare Workers. Each request gets a fresh McpServer instance; Zod-validated tools read and write notes in Workers KV, while a note://{id} resource template and a summarize_notes prompt expose the same data to clients.",
    caseStudyHeadings: {
      solutionHeading: "Solution",
      architectureHeading: "Interactive Architecture",
      featuresHeading: "Key Features",
    },
    developmentFocus: [
      "I am continuing to expand the server in small, tested increments.",
      "I am adding end-to-end checks for the /mcp endpoint.",
      "I am refining note storage and resource workflows for practical client integrations.",
    ],
    attribution:
      "Forked from Panaversity's open-source learn-mcp curriculum (MIT License); this fork's implementation is my own work.",
    features: [
      "Remote Streamable HTTP MCP endpoint at /mcp on Cloudflare Workers",
      "Fresh McpServer instance per request with no shared request state",
      "Zod-validated greet and get_time tools with structured output schemas",
      "Workers KV-backed list_notes, get_note, create_note, and delete_note tools",
      "Pagination, tool annotations, and recoverable error responses",
      "note://{id} resource template with resources/list and resources/read",
      "summarize_notes prompt with an optional tag instruction",
    ],
    tech: [
      "TypeScript",
      "Cloudflare Workers",
      "MCP SDK v2",
      "Zod",
      "Workers KV",
      "Vitest",
    ],
    workflow: [
      "MCP Client",
      "Worker /mcp",
      "Zod Tools",
      "Workers KV",
      "Resources / Prompt",
    ],
    workflowNotes: [
      "A connected MCP client calls the Worker's Streamable HTTP endpoint at /mcp.",
      "The Worker builds a fresh McpServer for each request with no shared request state.",
      "Validated tools expose list_notes, get_note, create_note, and delete_note.",
      "Notes persist under note:<id> keys in the Workers KV NOTES binding.",
      "Clients can read note://{id} resources and invoke the summarize_notes prompt.",
    ],
    visualization: "mcp",
    hasRagUniverse: false,
    repoUrl: "https://github.com/Abeersk/learn-mcp",
    demoUrl: null,
  },
] as const satisfies readonly Project[];

/** Section, dialog, visualization, and RAG labels from reference.html. */
export const projectsContent = {
  badgeLabel: "CASE_STUDIES",
  title: "Featured Projects",
  description:
    "Click any project to inspect the problem, architecture, and technical breakdown.",
  searchLabel: "Search projects",
  searchPlaceholder: "Search tech or project...",
  conceptualPreviewLabel: "Conceptual preview",
  filters: [
    { id: "all", label: "All" },
    { id: "ai", label: "AI Agents" },
    { id: "fullstack", label: "Full-Stack" },
  ],
  emptyTitle: "No matching projects",
  emptyDescription:
    "No projects match your current search and category filter. Try a different keyword or clear the filters.",
  clearFiltersLabel: "Clear filters",
  caseStudyLabel: "Case Study",
  dialog: {
    eyebrow: "Technical Case Study",
    problemHeading: "Problem",
    solutionHeading: "Approach",
    focusHeading: "Development Focus",
    architectureHeading: "Architecture / Workflow",
    featuresHeading: "Implemented Features",
    techHeading: "Technologies Used",
    openRepositoryLabel: "Open Repository",
    repositoryPendingLabel: "Repository URL Pending",
    liveDemoLabel: "Live Demo",
    demoPendingLabel: "Demo URL Pending",
    closeButtonLabel: "Close",
    closeIconLabel: "Close project case study",
  },
  visualization: {
    conceptualNote: "Conceptual visualization based on the project description.",
    circuitHeading: "Circuit workflow",
    layersHeading: "Layered system architecture",
    mcpHeading: "Conceptual MCP architecture",
    mcpNote:
      "Conceptual request flow based on the implemented server. This is not the interactive MCP Workflow Lab, and no live server call is made.",
    play: "Play flow",
    pause: "Pause flow",
    resume: "Resume flow",
    replay: "Replay flow",
    initialNote: "Select a component to inspect its role.",
  },
  rag: {
    title: "RAG Knowledge Universe",
    runLabel: "Run sample retrieval",
    resetLabel: "Reset retrieval",
    defaultResult: "Sample embedding clusters. No live vector search is performed.",
    simulatedResult:
      "Simulated query: “How do MCP tools work?” → matching MCP cluster highlighted → selected context returned to the agent.",
    clusters: [
      { label: "Robotics", x: 24, y: 35, color: "#a78bfa", relevant: false },
      { label: "MCP", x: 72, y: 34, color: "#67e8f9", relevant: true },
      { label: "Physical AI", x: 49, y: 76, color: "#6ee7b7", relevant: false },
    ],
    dotsPerCluster: 19,
  },
} as const satisfies ProjectsContent;
