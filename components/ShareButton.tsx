"use client";

import { cn } from "@/lib/utils";
import { preloadNativeShare, shareOrCopy } from "@/lib/native-share";
import type { SharePayload } from "@/lib/share";
import { Share } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type ShareButtonProps = {
  payload: SharePayload;
  className?: string;
};

export function ShareButton({ payload, className }: ShareButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const manualId = useId();

  useEffect(() => {
    preloadNativeShare();
  }, []);

  useEffect(() => {
    if (status !== "copied") {
      return;
    }
    const timer = window.setTimeout(() => {
      setStatus("idle");
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    if (status === "manual") {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [status]);

  async function handleShare() {
    if (pending) {
      return;
    }

    const resultPromise = shareOrCopy(payload);
    setPending(true);
    try {
      const result = await resultPromise;
      if (result === "copied") {
        setStatus("copied");
      } else if (result === "manual") {
        setStatus("manual");
      } else {
        setStatus("idle");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={cn("relative flex flex-col items-end", className)}>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          void handleShare();
        }}
        aria-label="공유하기"
        title="공유하기"
        className="inline-flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
      >
        <Share className="h-3.5 w-3.5" strokeWidth={1.6} />
      </button>
      {status === "copied" ? (
        <p
          role="status"
          className="absolute right-0 top-full z-10 mt-1 whitespace-nowrap text-[11px] tracking-wide text-muted-foreground"
        >
          링크를 복사했어요
        </p>
      ) : null}
      {status === "manual" ? (
        <div className="mt-1 w-[min(16.5rem,calc(100vw-2.5rem))] rounded-sm border border-border/80 bg-[hsl(var(--background))] p-2">
          <label className="sr-only" htmlFor={manualId}>
            공유 링크
          </label>
          <input
            ref={inputRef}
            id={manualId}
            readOnly
            value={payload.url}
            className="w-full bg-transparent text-[11px] leading-relaxed text-foreground outline-none"
            onFocus={(event) => event.currentTarget.select()}
          />
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
            링크를 선택해 복사해 주세요
          </p>
        </div>
      ) : null}
    </div>
  );
}
