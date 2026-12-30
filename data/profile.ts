import type { Profile } from "@/types/portfolio";

/**
 * Confirmed profile content from reference.html.
 * Do not add unverified URLs, credentials, or claims here.
 */
export const profile = {
  name: "Muhammad Abeer",
  initials: "MA",
  brandLogo: "/logos/logo-1.png",
  brandLogoScale: 1,
  role: "Full-Stack Agentic AI Engineer",
  /** No public showcase inbox yet; contact delivery uses the server-only recipient. */
  email: null,
  location: "Hyderabad, Pakistan",
  typedPhrases: [
    "Autonomous AI Agents & MCP Integrations",
    "Next.js, TypeScript & FastAPI Systems",
    "RAG Pipelines & Vector Search (Qdrant)",
    "Workflow Automation for Modern Teams",
  ],
  socials: [
    {
      label: "GitHub",
      href: "https://github.com/Abeersk",
      icon: "github",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/abeer-shaikh-431087381/",
      icon: "linkedin",
    },
    {
      label: "Upwork",
      href: "https://www.upwork.com/freelancers/~01716ff38f28964733?mp_source=share",
      icon: "upwork",
    },
  ],
  resume: {
    summary:
      "Computer Science undergraduate at HITMS and an active learner at GIAIC, building AI agents, Digital FTEs, intelligent automation systems and full-stack applications.",
    pdfPath: "/Muhammad_Abeer_Resume.pdf",
    availability: "Available for Opportunities — Remote roles & freelance projects",
    coreExpertise: [
      "Agentic AI",
      "Digital FTEs",
      "MCP",
      "RAG",
      "Next.js",
      "FastAPI",
      "Python",
      "TypeScript",
    ],
    selectedProjects: [
      {
        projectId: "bookpai",
        name: "Book-PAI",
        description:
          "Robotics book with an embedded Qdrant RAG assistant.",
      },
      {
        projectId: "autonomous",
        name: "Autonomous-FTEs",
        description:
          "Digital FTE automation framework using the OpenAI Agents SDK and MCP.",
      },
      {
        projectId: "hackathon3",
        name: "Hackathon 3",
        description:
          "Responsive e-commerce storefront with Sanity CMS and a persistent cart.",
      },
      {
        projectId: "mcplab",
        name: "MCP Server Engineering",
        description:
          "Remote Cloudflare Workers MCP server with typed note tools, KV storage, resources, and prompts.",
      },
    ],
    education: [
      {
        program: "BS Computer Science",
        institution: "HITMS",
      },
      {
        program: "Agentic AI",
        institution: "GIAIC",
      },
    ],
    careerFocus: [
      "AI Engineering",
      "Full-Stack Development",
      "Forward Deployed Engineering",
    ],
    careerFocusNote:
      "Forward Deployed Engineering is a career interest, not prior employment.",
  },
} as const satisfies Profile;
