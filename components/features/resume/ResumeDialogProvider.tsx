"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ResumeDialog } from "./ResumeDialog";

type ResumeDialogContextValue = {
  /**
   * Opens the shared summary dialog. Pass the trigger element (or rely on
   * `document.activeElement`) so focus returns there when the dialog closes.
   */
  openResume: (trigger?: HTMLElement | null) => void;
  pdfAvailable: boolean;
};

const ResumeDialogContext = createContext<ResumeDialogContextValue | null>(
  null,
);

type ResumeDialogProviderProps = {
  children: ReactNode;
  pdfAvailable: boolean;
};

/**
 * Owns the shared Quick Résumé Summary dialog state so every trigger
 * (header, mobile menu, hero) opens the same accessible dialog instance and
 * focus returns to the exact trigger that opened it.
 */
export function ResumeDialogProvider({
  children,
  pdfAvailable,
}: ResumeDialogProviderProps) {
  const [open, setOpen] = useState(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const openResume = useCallback((trigger?: HTMLElement | null) => {
    const active =
      trigger ??
      (document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);
    returnFocusRef.current = active;
    setOpen(true);
  }, []);

  const value = useMemo(
    () => ({ openResume, pdfAvailable }),
    [openResume, pdfAvailable],
  );

  return (
    <ResumeDialogContext.Provider value={value}>
      {children}
      <ResumeDialog
        open={open}
        onOpenChange={setOpen}
        pdfAvailable={pdfAvailable}
        returnFocusRef={returnFocusRef}
      />
    </ResumeDialogContext.Provider>
  );
}

export function useResumeDialog(): ResumeDialogContextValue {
  const context = useContext(ResumeDialogContext);
  if (!context) {
    throw new Error("useResumeDialog must be used within ResumeDialogProvider");
  }
  return context;
}
