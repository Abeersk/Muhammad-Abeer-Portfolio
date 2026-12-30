import type { Service } from "@/types/portfolio";

/** Services & capabilities grid from reference.html (lines 821-852). */
export const services = [
  {
    id: "ai-agent-development",
    title: "AI Agent Development",
    description:
      "Replace manual triage and repetitive research with goal-driven AI agents built using structured tool-calling and clear guardrails.",
    icon: "bot",
    tone: "purple",
  },
  {
    id: "mcp-integrations",
    title: "MCP Server & Tool Integrations",
    description:
      "Safely connect LLMs to internal APIs, databases, and developer workflows through standardized Model Context Protocol servers.",
    icon: "plug",
    tone: "emerald",
  },
  {
    id: "workflow-automation",
    title: "AI Workflow Automation",
    description:
      "Automate email routing, documentation updates, and operational tasks with Python scripts and multi-step agent pipelines.",
    icon: "settings",
    tone: "cyan",
  },
  {
    id: "rag-applications",
    title: "RAG-Based Applications",
    description:
      "Turn PDFs, docs, and internal knowledge bases into accurate, context-grounded Q&A assistants powered by Qdrant vector search.",
    icon: "search",
    tone: "blue",
  },
  {
    id: "api-integrations",
    title: "API Integrations",
    description:
      "Build reliable REST and FastAPI backend services unifying third-party tools, CMS platforms, auth, and databases.",
    icon: "git-branch",
    tone: "pink",
  },
  {
    id: "ai-fullstack-apps",
    title: "AI-Powered Full-Stack Apps",
    description:
      "Deliver responsive Next.js, TypeScript, and Tailwind CSS interfaces backed by scalable Python/FastAPI and PostgreSQL architectures.",
    icon: "monitor",
    tone: "indigo",
  },
] as const satisfies readonly Service[];
