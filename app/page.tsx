import { SkillsExplorer } from "@/components/features/skills/SkillsExplorer";
import { JsonLd } from "@/components/seo/JsonLd";
import { AboutSection } from "@/components/sections/AboutSection";
import { AutomationPlaygroundSection } from "@/components/sections/AutomationPlaygroundSection";
import { CertificationsSection } from "@/components/sections/CertificationsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { SimulatorSection } from "@/components/sections/SimulatorSection";
import { getSiteUrl } from "@/lib/site-url";
import { buildPersonJsonLd } from "@/lib/structured-data";

/**
 * Home page. Sections are rendered in reference.html order: Hero (with Agent
 * Core Map), About, Services, Featured Projects, AI Automation Playground
 * (with Business Solutions Discovery), MCP Workflow Lab,
 * Skills, Certifications (omitted while no verified credential is configured),
 * Experience, and Contact.
 */
export default function Home() {
  return (
    <>
      <JsonLd data={buildPersonJsonLd(getSiteUrl())} />
      <main id="main-content">
        <HeroSection />
        <AboutSection />
        <ServicesSection />
        <ProjectsSection />
        <AutomationPlaygroundSection />
        <SimulatorSection />
        <SkillsExplorer />
        <CertificationsSection />
        <ExperienceSection />
        <ContactSection />
      </main>
    </>
  );
}
