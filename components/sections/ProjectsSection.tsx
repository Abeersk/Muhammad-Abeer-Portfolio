import { ProjectsExplorer } from "@/components/features/projects/ProjectsExplorer";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { projects, projectsContent } from "@/data/projects";

/**
 * Featured Projects section (reference.html lines 857-1002).
 * Server wrapper around the interactive ProjectsExplorer client island.
 */
export function ProjectsSection() {
  return (
    <Section id="projects" className="relative" aria-labelledby="projects-heading">
      <Container>
        <ProjectsExplorer projects={projects} content={projectsContent} />
      </Container>
    </Section>
  );
}
