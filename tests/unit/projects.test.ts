import { describe, expect, it } from "vitest";

import {
  filterProjects,
  matchesProjectCategory,
  matchesProjectQuery,
} from "@/components/features/projects/projects-helpers";
import { projects, projectsContent } from "@/data/projects";
import type { Project } from "@/types/portfolio";

describe("projects data invariants", () => {
  it("defines the four reference projects in order with complete workflows", () => {
    expect(projects.map((project) => project.cardTitle)).toEqual([
      "Book-PAI",
      "Hackathon 3",
      "Autonomous-FTEs",
      "MCP Server Engineering",
    ]);
    expect(new Set(projects.map((project) => project.id)).size).toBe(4);

    for (const project of projects) {
      expect(project.workflow.length).toBeGreaterThanOrEqual(4);
      expect(project.workflowNotes).toHaveLength(project.workflow.length);
      expect(project.workflowNotes.every((note) => note.length > 0)).toBe(true);
      expect(project.categories.length).toBeGreaterThan(0);
      expect(project.tags.length).toBeGreaterThan(0);
      expect(project.features.length).toBeGreaterThan(0);
      expect(project.tech.length).toBeGreaterThan(0);
      expect(project.overview.length).toBeGreaterThan(0);
      expect(project.problem.length).toBeGreaterThan(0);
      expect(project.solution.length).toBeGreaterThan(0);
    }
  });

  it("keeps project-specific statuses, workflow structure, and visualization styles", () => {
    expect(projects.map((project) => project.status)).toEqual([
      "Completed",
      "Completed",
      "In Development",
      "In Development",
    ]);
    expect(projects.map((project) => project.workflow.length)).toEqual([
      5, 4, 5, 5,
    ]);
    expect(
      projects
        .filter((project) => project.visualization === "circuit")
        .map((project) => project.id),
    ).toEqual(["autonomous"]);
    expect(
      projects
        .filter((project) => project.visualization === "mcp")
        .map((project) => project.id),
    ).toEqual(["mcplab"]);
    expect(
      projects
        .filter((project) => project.hasRagUniverse)
        .map((project) => project.id),
    ).toEqual(["bookpai"]);
  });

  it("presents MCP Server Engineering as an in-progress build without overclaiming", () => {
    const mcplab: Project | undefined = projects.find(
      (project) => project.id === "mcplab",
    );
    if (!mcplab) throw new Error("expected MCP Server Engineering");

    expect(mcplab.cardTitle).toBe("MCP Server Engineering");
    expect(mcplab.modalTitle).toBe("MCP Server Engineering");
    expect(mcplab.status).toBe("In Development");
    expect(mcplab.statusTone).toBe("amber");
    expect(mcplab.repoUrl).toBe("https://github.com/Abeersk/learn-mcp");
    expect(mcplab.demoUrl).toBeNull();
    expect(mcplab.caseStudyHeadings).toEqual({
      solutionHeading: "Solution",
      architectureHeading: "Interactive Architecture",
      featuresHeading: "Key Features",
    });
    expect(mcplab.developmentFocus?.length).toBeGreaterThan(0);
    expect(mcplab.attribution).toContain("Panaversity");
    expect(mcplab.attribution).toContain("learn-mcp curriculum");
    expect(mcplab.attribution).toContain("MIT License");
    expect(mcplab.features.join(" ")).toContain("Workers KV");
    expect(mcplab.features.join(" ")).toContain("note://{id}");
    expect(mcplab.features.join(" ")).toContain("summarize_notes");
    expect(mcplab.description).not.toMatch(/AI-Native Book/i);
    expect(JSON.stringify(mcplab)).not.toMatch(
      /\bstep\s*\d|\bsteps\s*\d|learning objective|unimplemented|completion/i,
    );
    expect(projectsContent.visualization.mcpNote).not.toMatch(
      /\bstep\s*\d|\bsteps\s*\d/i,
    );
  });

  it("keeps RAG metadata complete and conceptual (3 clusters x 19 dots)", () => {
    expect(projectsContent.rag.clusters).toHaveLength(3);
    expect(projectsContent.rag.dotsPerCluster).toBe(19);
    expect(
      projectsContent.rag.clusters
        .filter((cluster) => cluster.relevant)
        .map((cluster) => cluster.label),
    ).toEqual(["MCP"]);
    expect(projectsContent.rag.defaultResult).toContain("No live vector search");
    expect(projectsContent.rag.simulatedResult).toContain("Simulated query");
    expect(projectsContent.visualization.conceptualNote).toContain(
      "Conceptual visualization",
    );
  });

  it("stores only verified project URLs and never profile-root links", () => {
    const linked = Object.fromEntries(
      projects.map((project) => [
        project.id,
        { repo: project.repoUrl, demo: project.demoUrl },
      ]),
    );

    expect(linked.bookpai).toEqual({
      repo: "https://github.com/Abeersk/Book-PAI",
      demo: "https://book-pai.vercel.app/",
    });
    expect(linked.hackathon3).toEqual({
      repo: "https://github.com/Abeersk/Hackathon_3",
      demo: "https://hackathon-3-gtzu.vercel.app",
    });
    expect(linked.autonomous).toEqual({ repo: null, demo: null });
    expect(linked.mcplab).toEqual({
      repo: "https://github.com/Abeersk/learn-mcp",
      demo: null,
    });

    for (const project of projects) {
      for (const url of [project.repoUrl, project.demoUrl]) {
        if (url === null) continue;
        expect(url).not.toBe("");
        expect(url).not.toMatch(/^https:\/\/github\.com\/[^/]+\/?$/);
        expect(url).toMatch(/^https:\/\//);
      }
    }
  });
});

describe("project filtering helpers", () => {
  it("matches categories and search terms independently", () => {
    const autonomous = projects[2];
    const hackathon = projects[1];
    if (!autonomous || !hackathon) throw new Error("expected fixtures");

    expect(matchesProjectCategory(autonomous, "ai")).toBe(true);
    expect(matchesProjectCategory(autonomous, "fullstack")).toBe(false);
    expect(matchesProjectCategory(autonomous, "all")).toBe(true);
    expect(matchesProjectQuery(hackathon, "  SANITY ")).toBe(true);
    expect(matchesProjectQuery(hackathon, "qdrant")).toBe(false);
    expect(matchesProjectQuery(hackathon, "   ")).toBe(true);
  });

  it("composes category AND search into one derived result list (B6 regression)", () => {
    expect(filterProjects(projects, "all", "").map((project) => project.id)).toEqual([
      "bookpai",
      "hackathon3",
      "autonomous",
      "mcplab",
    ]);
    expect(filterProjects(projects, "ai", "").map((project) => project.id)).toEqual([
      "bookpai",
      "autonomous",
      "mcplab",
    ]);
    expect(
      filterProjects(projects, "fullstack", "").map((project) => project.id),
    ).toEqual(["bookpai", "hackathon3", "mcplab"]);

    // Reference defect B6: "Hackathon" must not leak a full-stack card into AI.
    expect(filterProjects(projects, "ai", "Hackathon")).toEqual([]);
    expect(
      filterProjects(projects, "fullstack", "Hackathon").map(
        (project) => project.id,
      ),
    ).toEqual(["hackathon3"]);

    expect(
      filterProjects(projects, "fullstack", "qdrant").map(
        (project) => project.id,
      ),
    ).toEqual(["bookpai"]);
    expect(
      filterProjects(projects, "ai", "qdrant").map((project) => project.id),
    ).toEqual(["bookpai"]);
    expect(
      filterProjects(projects, "ai", "mcp").map((project) => project.id),
    ).toEqual(["autonomous", "mcplab"]);
    expect(
      filterProjects(projects, "fullstack", "mcp").map((project) => project.id),
    ).toEqual(["mcplab"]);
    expect(
      filterProjects(projects, "all", "cloudflare").map((project) => project.id),
    ).toEqual(["mcplab"]);

    expect(
      filterProjects(projects, "all", "  NEXTJS ").map((project) => project.id),
    ).toEqual(["bookpai", "hackathon3"]);
    expect(filterProjects(projects, "all", "no-such-tech")).toEqual([]);
  });
});
