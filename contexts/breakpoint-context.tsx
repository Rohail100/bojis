"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useIsMobile } from "@/hooks/use-is-mobile";

interface BreakpointContextValue {
  isMobile: boolean;
}

const BreakpointContext = createContext<BreakpointContextValue>({ isMobile: false });

export function BreakpointProvider({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile();
  return (
    <BreakpointContext.Provider value={{ isMobile }}>
      {children}
    </BreakpointContext.Provider>
  );
}

export function useBreakpoint(): BreakpointContextValue {
  return useContext(BreakpointContext);
}
