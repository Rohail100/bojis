"use client";

import { useSyncExternalStore } from "react";

const MOBILE_BREAKPOINT = "(max-width: 767px)";

let mql: MediaQueryList | null = null;
const listeners = new Set<() => void>();

function getMql(): MediaQueryList | null {
  if (typeof window === "undefined") return null;
  if (!mql) {
    mql = window.matchMedia(MOBILE_BREAKPOINT);
    mql.addEventListener("change", () => {
      listeners.forEach((cb) => cb());
    });
  }
  return mql;
}

function subscribe(cb: () => void) {
  getMql();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot(): boolean {
  return getMql()?.matches ?? false;
}

export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
