import { Fragment, type CSSProperties } from "react";

import { cn } from "@/lib/utils";
import type { Project, ProjectsContent } from "@/types/portfolio";

import { RagKnowledgeUniverse } from "./RagKnowledgeUniverse";
import styles from "./projects.module.css";
import { useProjectFlow } from "./useProjectFlow";

type ProjectVisualizationProps = {
  project: Project;
  content: ProjectsContent;
};

/**
 * Project-specific architecture visualization from reference.html lines
 * 2126-2144: layered system diagram for Book-PAI and Hackathon 3; animated
 * circuit workflow for Autonomous-FTEs; a conceptual MCP request-flow diagram
 * with sequential highlights for MCP Server Engineering. Every panel is explicitly
 * labelled as a conceptual visualization and never calls a live service.
 */
export function ProjectVisualization({
  project,
  content,
}: ProjectVisualizationProps) {
  const {
    visualRef,
    activeIndex,
    status,
    note,
    buttonLabel,
    togglePlayback,
    selectStage,
  } = useProjectFlow({
    steps: project.workflow,
    notes: project.workflowNotes,
    labels: content.visualization,
  });

  const isCircuit = project.visualization === "circuit";
  const isMcp = project.visualization === "mcp";
  const heading = isMcp
    ? content.visualization.mcpHeading
    : isCircuit
      ? content.visualization.circuitHeading
      : content.visualization.layersHeading;
  const flowProgress =
    project.workflow.length > 1
      ? (activeIndex / (project.workflow.length - 1)) * 100
      : 0;

  return (
    <div
      ref={visualRef}
      id="project-visual"
      data-project={project.id}
      data-status={status}
      data-visualization={project.visualization}
      className={cn(
        styles.visual,
        isCircuit && styles.circuit,
        isMcp && styles.mcp,
        !isCircuit && !isMcp && styles.layers,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-bold text-white">{heading}</h4>
        <button
          type="button"
          id="project-trace"
          onClick={togglePlayback}
          className="signature-control"
        >
          {buttonLabel}
        </button>
      </div>

      <p className="mt-2">
        {isMcp
          ? content.visualization.mcpNote
          : content.visualization.conceptualNote}
      </p>

      <div
        className={styles.flowTrack}
        data-flow-track
        aria-hidden="true"
      >
        <span
          className={styles.flowPacket}
          data-flow-packet
          data-status={status}
          style={
            {
              "--flow-progress": `${flowProgress}%`,
            } as CSSProperties
          }
        />
      </div>

      <div
        className={cn(styles.flow, isMcp && styles.mcpFlow)}
        role="group"
        aria-label={heading}
      >
        {project.workflow.map((step, index) => (
          <Fragment key={`${step}-${index}`}>
            <button
              type="button"
              className={cn(styles.stage, isMcp && styles.mcpStage)}
              data-step={index}
              data-index={index + 1}
              data-state={
                index === activeIndex
                  ? "active"
                  : index < activeIndex
                    ? "visited"
                    : "upcoming"
              }
              aria-pressed={index === activeIndex}
              onClick={() => selectStage(index)}
            >
              <span className={styles.stageLabel}>{step}</span>
            </button>
            {index < project.workflow.length - 1 ? (
              <span
                className={cn(
                  styles.wire,
                  index === activeIndex && styles.wireActive,
                )}
                aria-hidden="true"
              >
                →
              </span>
            ) : null}
          </Fragment>
        ))}
      </div>

      <p id="project-flow-note" aria-live="polite">
        {note || content.visualization.initialNote}
      </p>

      {project.hasRagUniverse ? (
        <RagKnowledgeUniverse rag={content.rag} />
      ) : null}
    </div>
  );
}
