"use client";

// Frozen Wanted demo behavior

import { FAVORITE_SAVE_ERROR } from "@/lib/user-library";
import { useSavedArtworks } from "@/lib/use-saved-artworks";
import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";
import { useState } from "react";

type SaveButtonProps = {
  artworkId: string;
  className?: string;
  size?: "default" | "compact";
};

export function SaveButton({
  artworkId,
  className,
  size = "default",
}: SaveButtonProps) {
  const { isSaved, toggleSaved, ready } = useSavedArtworks();
  const saved = isSaved(artworkId);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle() {
    if (pending) {
      return;
    }

    setError(null);
    setPending(true);
    try {
      await toggleSaved(artworkId);
    } catch {
      setError(FAVORITE_SAVE_ERROR);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-end">
      <button
        type="button"
        disabled={!ready || pending}
        onClick={() => {
          void handleToggle();
        }}
        aria-pressed={saved}
        aria-label={saved ? "저장 취소" : "작품 저장"}
        className={cn(
          "inline-flex items-center justify-center rounded-full border text-foreground transition-colors disabled:opacity-50",
          size === "compact"
            ? "h-9 w-9 border-foreground/10 bg-[hsl(var(--background)/0.88)] backdrop-blur-[6px] hover:bg-[hsl(var(--background))]"
            : "h-10 w-10 border-border bg-[hsl(var(--background))] hover:bg-secondary",
          className,
        )}
      >
        <Heart
          className={cn(
            size === "compact" ? "h-3.5 w-3.5" : "h-[18px] w-[18px]",
            saved && "fill-current",
          )}
          strokeWidth={1.6}
        />
      </button>
      {error && size !== "compact" ? (
        <p className="mt-2 max-w-[220px] text-right text-[11px] leading-relaxed text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
