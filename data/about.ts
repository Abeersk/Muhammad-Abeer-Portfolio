import type { AboutContent } from "@/types/portfolio";

/**
 * About section content.
 *
 * Copy is structured as typed segments so a few key ideas can be highlighted
 * with the existing palette while the rendered paragraph text stays exact.
 */
export const aboutContent = {
  badgeLabel: "ABOUT_ME",
  title: "Building Intelligent Systems for Real-World Problems",
  paragraphs: [
    [
      { text: "I'm Muhammad Abeer, a Computer Science undergraduate at " },
      { text: "HITMS", emphasis: "accent" },
      { text: " and an active learner at " },
      { text: "GIAIC", emphasis: "accent" },
      { text: ", specializing in " },
      { text: "Agentic AI", emphasis: "cyan" },
      { text: " and full-stack development." },
    ],
    [
      {
        text: "I approach software engineering by understanding how people work, identifying operational challenges, and building ",
      },
      { text: "practical solutions", emphasis: "strong" },
      { text: " that improve existing workflows." },
    ],
    [
      {
        text: "My work spans Digital FTEs, AI agents, MCP integrations, RAG-powered applications, and workflow automation. I combine these technologies with ",
      },
      { text: "traditional software engineering", emphasis: "accent" },
      { text: " to build " },
      { text: "reliable, maintainable applications", emphasis: "emerald" },
      { text: " that address real-world problems." },
    ],
  ],
  facts: [
    {
      id: "education",
      label: "Education",
      value: "BS Computer Science",
      icon: "graduation-cap",
      tone: "indigo",
    },
    {
      id: "specialization",
      label: "Specialization",
      value: "Agentic AI & Full Stack",
      icon: "layers",
      tone: "purple",
    },
    {
      id: "location",
      label: "Location",
      value: "Hyderabad, Pakistan",
      icon: "map-pin",
      tone: "blue",
    },
  ],
  learningTitle: "Currently Learning",
  learning: [
    { label: "Multi-Agent Orchestration", tone: "indigo" },
    { label: "Production MCP Servers", tone: "cyan" },
    { label: "Agent Evaluation & Guardrails", tone: "emerald" },
    { label: "Data Structures & Algorithms", tone: "purple" },
  ],
  careerDirection: {
    eyebrow: "✦ CAREER DIRECTION",
    title: "Forward Deployed Engineering",
    description:
      "I'm working toward becoming a Forward Deployed Engineer, combining AI engineering, full-stack development, and hands-on collaboration with customers to understand operational challenges and turn them into working software.",
    badges: [
      "Problem Discovery",
      "AI Integration",
      "Solution Engineering",
      "Deployment & Iteration",
    ],
  },
} as const satisfies AboutContent;
