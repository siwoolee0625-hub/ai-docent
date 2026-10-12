// FROZEN WANTED DEMO — do not modify unless explicitly requested
import { isDemoModeServer } from "@/lib/demo-mode.server";
import type { ReactNode } from "react";

export async function DemoScreen({
  demo,
  app,
}: {
  demo: ReactNode;
  app: ReactNode;
}) {
  if (await isDemoModeServer()) {
    return demo;
  }
  return app;
}
