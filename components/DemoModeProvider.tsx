"use client";

import { DEMO_MODE_EVENT, isDemoMode } from "@/lib/demo-mode";
import { exitDemoModeAction } from "@/lib/demo-mode.actions";
import { exitDemoMode } from "@/lib/demo-library";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";

type DemoModeContextValue = {
  isDemo: boolean;
  ready: boolean;
  exitDemo: () => void;
};

const DemoModeContext = createContext<DemoModeContextValue>({
  isDemo: false,
  ready: false,
  exitDemo: () => {},
});

export function DemoModeProvider({ children }: { children: ReactNode }) {
  const [isDemo, setIsDemo] = useState(false);
  const [ready, setReady] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    setIsDemo(isDemoMode());
    setReady(true);
    const sync = () => setIsDemo(isDemoMode());
    window.addEventListener(DEMO_MODE_EVENT, sync);
    return () => window.removeEventListener(DEMO_MODE_EVENT, sync);
  }, []);

  const exitDemo = useCallback(() => {
    exitDemoMode();
    setIsDemo(false);
    startTransition(() => {
      void exitDemoModeAction();
    });
  }, []);

  const value = useMemo(
    () => ({ isDemo, ready, exitDemo }),
    [exitDemo, isDemo, ready],
  );

  return (
    <DemoModeContext.Provider value={value}>{children}</DemoModeContext.Provider>
  );
}

export function useDemoMode() {
  return useContext(DemoModeContext);
}
