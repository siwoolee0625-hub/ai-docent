"use client";

import { deleteAccount } from "@/app/settings/actions";
import { ACCOUNT_DELETE_ERROR, ACCOUNT_DELETE_WARNING } from "@/lib/account";
import { clearNormalAccountLocalState } from "@/lib/account-local-state";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useId, useState } from "react";

type AccountDeleteDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function AccountDeleteDialog({ open, onClose }: AccountDeleteDialogProps) {
  const titleId = useId();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setPending(false);
      setError(null);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, pending]);

  async function handleConfirm() {
    if (pending) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const userId = user?.id ?? null;

      const result = await deleteAccount();
      if (!result.ok) {
        setError(ACCOUNT_DELETE_ERROR);
        setPending(false);
        return;
      }

      clearNormalAccountLocalState(userId);
      await supabase.auth.signOut();
      window.location.assign("/");
    } catch {
      setError(ACCOUNT_DELETE_ERROR);
      setPending(false);
    }
  }

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        aria-label="닫기"
        className="absolute inset-0 bg-black/30"
        onClick={() => {
          if (!pending) {
            onClose();
          }
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="app-sheet-panel relative z-10 rounded-t-lg bg-[hsl(var(--background))] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 shadow-[0_-8px_24px_hsl(28_16%_16%/0.08)]"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
        <h2
          id={titleId}
          className="min-w-0 break-keep font-medium text-[1.15rem] leading-snug"
        >
          계정을 삭제할까요?
        </h2>
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          {ACCOUNT_DELETE_WARNING}
        </p>
        {error ? (
          <p className="mt-3 text-[13px] leading-relaxed text-foreground/80">
            {error}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              void handleConfirm();
            }}
            className="flex min-h-11 w-full items-center justify-center border border-foreground/15 text-[13px] tracking-wide text-foreground/80 disabled:opacity-60"
          >
            {pending ? "삭제하는 중…" : "계정 삭제하기"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="btn-ghost"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
}
