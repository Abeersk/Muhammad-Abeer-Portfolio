/**
 * Cross-section bridge for opening an existing project case study from
 * outside the Projects explorer (for example, a case-study link placed in
 * another section). The Projects explorer listens for this event and opens
 * its shared dialog.
 */
export const OPEN_PROJECT_EVENT = "portfolio:open-project";

export type OpenProjectEventDetail = {
  projectId: string;
};

export function requestOpenProject(projectId: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<OpenProjectEventDetail>(OPEN_PROJECT_EVENT, {
      detail: { projectId },
    }),
  );
}
