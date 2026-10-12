"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function HomeFeedRetryButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className="mt-2 inline-flex min-h-9 items-center text-[13px] text-foreground underline decoration-border underline-offset-4 disabled:opacity-50"
      disabled={pending}
      onClick={() => {
        startTransition(() => {
          router.refresh();
        });
      }}
    >
      {pending ? "다시 불러오는 중" : "다시 시도"}
    </button>
  );
}
