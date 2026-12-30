"use client";

import { useSyncExternalStore } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function getMediaQueryList(): MediaQueryList | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return null;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY);
}

function subscribe(callback: () => void) {
  const mediaQueryList = getMediaQueryList();
  if (!mediaQueryList) return () => {};

  if (typeof mediaQueryList.addEventListener === "function") {
    mediaQueryList.addEventListener("change", callback);
    return () => mediaQueryList.removeEventListener("change", callback);
  }

  // Safari < 14 fallback.
  mediaQueryList.addListener(callback);
  return () => mediaQueryList.removeListener(callback);
}

function getSnapshot() {
  return getMediaQueryList()?.matches ?? false;
}

function getServerSnapshot() {
  return false;
}

/**
 * Live `prefers-reduced-motion` subscription. Unlike reading `matchMedia`
 * once at module load, this updates if the user changes the OS/browser setting.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
