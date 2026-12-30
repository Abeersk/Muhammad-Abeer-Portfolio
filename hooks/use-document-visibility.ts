"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  if (typeof document === "undefined") return () => {};
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

function getSnapshot() {
  if (typeof document === "undefined") return false;
  return document.visibilityState === "hidden" || document.hidden;
}

function getServerSnapshot() {
  return false;
}

/** Tracks tab visibility so timers and ambient motion can pause off-tab. */
export function useDocumentVisibility(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
