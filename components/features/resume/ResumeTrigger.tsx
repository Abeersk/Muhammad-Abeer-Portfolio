"use client";

import type { ReactNode } from "react";

import { useResumeDialog } from "./ResumeDialogProvider";

type ResumeTriggerProps = {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
};

/** Button that opens the shared resume summary dialog. */
export function ResumeTrigger({
  children,
  className,
  ariaLabel,
}: ResumeTriggerProps) {
  const { openResume } = useResumeDialog();

  return (
    <button
      type="button"
      onClick={(event) => openResume(event.currentTarget)}
      className={className}
      aria-label={ariaLabel}
      aria-haspopup="dialog"
    >
      {children}
    </button>
  );
}
