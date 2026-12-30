"use client";

import type { MouseEvent, ReactNode } from "react";

import { requestOpenProject } from "./project-events";

type CaseStudyLinkProps = {
  projectId: string;
  children: ReactNode;
  className?: string;
};

/**
 * Inline project link used in body copy. It opens the project's existing
 * case-study dialog in the Projects explorer; without JavaScript it falls
 * back to the `#projects` anchor so the destination still works.
 */
export function CaseStudyLink({
  projectId,
  children,
  className,
}: CaseStudyLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Preserve standard modified-click behaviour (new tab, etc.).
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    requestOpenProject(projectId);
  }

  return (
    <a
      href="#projects"
      onClick={handleClick}
      className={className}
      title="Open case study"
    >
      {children}
      <span className="sr-only"> (opens case study)</span>
    </a>
  );
}
