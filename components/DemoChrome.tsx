"use client";

import { useDemoMode } from "@/components/DemoModeProvider";

export function DemoChrome() {
  const { isDemo, exitDemo } = useDemoMode();

  if (!isDemo) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-3 px-5 py-1.5">
      <p className="text-[10px] tracking-[0.18em] text-muted-foreground/70">
        체험 모드
      </p>
      <button
        type="button"
        onClick={exitDemo}
        className="text-[11px] tracking-wide text-muted-foreground/80 underline decoration-border/70 underline-offset-4 hover:text-foreground"
      >
        로그인해서 시작하기
      </button>
    </div>
  );
}

export function ExitDemoButton({ className }: { className?: string }) {
  const { isDemo, exitDemo } = useDemoMode();

  if (!isDemo) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={exitDemo}
      className={
        className ??
        "min-h-9 text-xs tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
      }
    >
      로그인해서 시작하기
    </button>
  );
}
