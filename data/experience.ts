import type { ExperienceContent } from "@/types/portfolio";

/** Education & learning journey + quote card from reference.html (lines 1299-1335). */
export const experienceContent = {
  heading: "Education & Learning Journey",
  subheading: "// Academic foundation & hands-on project work",
  quote: '"Technology is best when it brings people together."',
  signature: "— Abeer",
  location: "Hyderabad, Sindh, Pakistan",
  entries: [
    {
      id: "bs-cs",
      title: "BS Computer Science",
      subtitle:
        "Hyderabad Institute for Technology and Management Sciences (HITMS) | 2025 – Present",
      description:
        "Studying core computer science fundamentals including object-oriented programming, data structures, databases, and computer networks.",
      tone: "blue",
    },
    {
      id: "giaic",
      title: "GIAIC – Governor Sindh Initiative (Agentic AI)",
      subtitle:
        "Agentic AI, Web3 & Modern Cloud-Native Development | 2025 – Present",
      description:
        "Building hands-on projects with autonomous AI agents, Model Context Protocol (MCP), RAG pipelines, and spec-driven development workflows.",
      tone: "indigo",
    },
    {
      id: "independent",
      title: "Independent Projects & Hackathons",
      subtitle: "Full-Stack & AI Engineering | 2024 – Present",
      description:
        "Designing and shipping personal web applications, vector-backed learning platforms, and automation prototypes.",
      tone: "purple",
    },
  ],
} as const satisfies ExperienceContent;
