import type {
  SkillGroup,
  SkillTierOption,
  SkillsContent,
} from "@/types/portfolio";

/** Familiarity tier filter options from reference.html (lines 1117-1122). */
export const skillTiers = [
  { id: "all", label: "All", color: "#818cf8" },
  { id: "core", label: "Core", color: "#34d399" },
  { id: "familiar", label: "Familiar", color: "#60a5fa" },
  { id: "learning", label: "Learning", color: "#fbbf24" },
] as const satisfies readonly SkillTierOption[];

/** Section copy, view labels, legend, and inspector strings. */
export const skillsContent = {
  badgeLabel: "TECH_STACK",
  title: "Technical Skills",
  description: "Explore my technical skills by domain and familiarity.",
  filterGroupLabel: "Filter skills",
  tiers: skillTiers,
  // All is a filter-only option; the legend shows the three familiarity tiers.
  legendTiers: skillTiers.filter((tier) => tier.id !== "all"),
  viewGroupLabel: "Skill display",
  views: {
    overview: "Skills overview",
    connected: "Connected view",
  },
  networkLabel: "Explore skill domains",
  emptyMessage: "No technologies in this familiarity level.",
  countSingular: "technology",
  countPlural: "technologies",
  tierSuffixSeparator: " • ",
} as const satisfies SkillsContent;

/**
 * Six skill groups / 35 skills from reference.html (lines 1148-1237).
 * Connected-view labels, accents, and icons are defined once here (the
 * reference kept them in a separate positional `skillDesign` array).
 */
export const skillGroups = [
  {
    id: "frontend",
    title: "Frontend Development",
    label: "Frontend",
    color: "#60a5fa",
    icon: "code",
    overviewTone: "blue",
    skills: [
      { name: "HTML5", tier: "core" },
      { name: "CSS3", tier: "core" },
      { name: "JavaScript", tier: "core" },
      { name: "TypeScript", tier: "core" },
      { name: "Next.js", tier: "core" },
      { name: "Tailwind CSS", tier: "core" },
      { name: "Shadcn / daisyUI", tier: "familiar" },
      { name: "Framer Motion", tier: "familiar" },
    ],
  },
  {
    id: "backend",
    title: "Backend & APIs",
    label: "Backend & APIs",
    color: "#34d399",
    icon: "server",
    overviewTone: "emerald",
    skills: [
      { name: "Python", tier: "core" },
      { name: "FastAPI", tier: "core" },
      { name: "REST APIs", tier: "core" },
      { name: "Node.js", tier: "familiar" },
      { name: "WebSockets", tier: "learning" },
    ],
  },
  {
    id: "ai",
    title: "AI / LLMs & Agentic Systems",
    label: "AI & Agents",
    color: "#a78bfa",
    icon: "bot",
    overviewTone: "purple",
    skills: [
      { name: "OpenAI Agents SDK", tier: "core" },
      { name: "MCP", tier: "core" },
      { name: "RAG", tier: "core" },
      { name: "Gemini AI", tier: "familiar" },
      { name: "AI CLI Workflows", tier: "familiar" },
      { name: "Agent Evals", tier: "learning" },
    ],
  },
  {
    id: "data",
    title: "Databases & Vector Stores",
    label: "Data & Storage",
    color: "#22d3ee",
    icon: "database",
    overviewTone: "cyan",
    skills: [
      { name: "PostgreSQL", tier: "core" },
      { name: "MySQL", tier: "core" },
      { name: "Neon", tier: "familiar" },
      { name: "Supabase", tier: "familiar" },
      { name: "Sanity CMS", tier: "familiar" },
      { name: "Qdrant", tier: "familiar" },
      { name: "NoSQL", tier: "learning" },
    ],
  },
  {
    id: "devops",
    title: "DevOps & Deployment",
    label: "DevOps",
    color: "#e879a5",
    icon: "cloud",
    overviewTone: "pink",
    skills: [
      { name: "Git & GitHub", tier: "core" },
      { name: "Vercel", tier: "core" },
      { name: "Docker", tier: "familiar" },
      { name: "GitHub Actions", tier: "familiar" },
      { name: "CI/CD", tier: "learning" },
      { name: "Stripe", tier: "learning" },
    ],
  },
  {
    id: "design",
    title: "Design & Others",
    label: "Design & Tools",
    color: "#fbbf24",
    icon: "palette",
    overviewTone: "amber",
    skills: [
      { name: "Responsive UI", tier: "core" },
      { name: "Figma / UI-UX", tier: "familiar" },
      { name: "Clerk Auth", tier: "learning" },
    ],
  },
] as const satisfies readonly SkillGroup[];

/** Default inspected domain: "AI / LLMs & Agentic Systems" (index 2). */
export const defaultSkillGroupIndex = 2;
export const defaultSkillTier = "all" as const;
