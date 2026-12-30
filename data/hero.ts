import type { HeroContent } from "@/types/portfolio";

/**
 * Hero copy and side badges from reference.html (lines 484-601).
 * The portrait shows the branded monogram placeholder until
 * `portrait.display` is switched to "image" for the supplied developer portrait.
 */
export const heroContent = {
  availabilityLabel: "Full-Stack Agentic AI Engineer",
  headingPrefix: "I Build",
  headingHighlight: "Autonomous AI Agents",
  headingSuffix: "& Scalable Web Apps",
  intro: {
    lead: "Hi, I'm",
    name: "Muhammad Abeer",
    middle:
      ". I help startups and teams automate repetitive workflows, streamline operations, and build intelligent products with",
    focus: "AI agents and full-stack development",
  },
  techStack: ["Agentic AI", "MCP", "RAG", "Next.js", "FastAPI"],
  portrait: {
    name: "Muhammad Abeer",
    caption: "Agentic AI & Full-Stack Engineer",
    display: "placeholder",
    image: {
      src: "/images/hero-portrait.png",
      alt: "Muhammad Abeer wearing glasses and a brown polo shirt in front of a subtle network backdrop",
    },
  },
  badges: [
    {
      id: "availability",
      title: "Available for Opportunities",
      description: "Remote roles & freelance projects",
      tone: "emerald",
      pulse: true,
    },
    {
      id: "agents",
      title: "AI Agents & RAG",
      description: "Context-aware LLM systems",
      tone: "indigo",
      icon: "bot",
    },
    {
      id: "web",
      title: "Full-Stack Web Apps",
      description: "Next.js, TypeScript & FastAPI",
      tone: "blue",
      icon: "layers",
    },
    {
      id: "mcp",
      title: "Automation & MCP",
      description: "Tool-calling & API pipelines",
      tone: "cyan",
      icon: "link",
    },
    {
      id: "education",
      title: "BS Computer Science",
      description: "HITMS, Hyderabad, Pakistan",
      tone: "purple",
      icon: "graduation-cap",
    },
  ],
} as const satisfies HeroContent;
