"use client";

import { EXHIBITION_SAVE_ERROR } from "@/lib/exhibition-saves";
import { UserLibraryError } from "@/lib/library-errors";
import { useSavedExhibitions } from "@/lib/use-saved-exhibitions";
import { cn } from "@/lib/utils";
import { Bookmark } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

type ExhibitionSaveButtonProps = {
  exhibitionId: string;
  variant?: "icon" | "label";
  className?: string;
};

export function ExhibitionSaveButton({
  exhibitionId,
  variant = "icon",
  className,
}: ExhibitionSaveButtonProps) {
  const { isSaved, toggleSaved, ready, signedIn } = useSavedExhibitions();
  const saved = isSaved(exhibitionId);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const label = saved ? "저장됨" : "저장";

  function loginHref() {
    const next =
      pathname && pathname.startsWith("/") && !pathname.startsWith("//")
        ? pathname
        : "/exhibitions";
    return `/?next=${encodeURIComponent(next)}`;
  }

  async function handleToggle() {
    if (pending) {
      return;
    }

    if (!signedIn) {
      router.push(loginHref());
      return;
    }

    setError(null);
    setPending(true);
    try {
      await toggleSaved(exhibitionId);
    } catch (caught) {
      if (
        caught instanceof UserLibraryError &&
        caught.code === "unauthenticated"
      ) {
        router.push(loginHref());
        return;
      }
      setError(EXHIBITION_SAVE_ERROR);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={cn("flex flex-col items-end", className)}>
      <button
        type="button"
        disabled={!ready || pending}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void handleToggle();
        }}
        aria-pressed={saved}
        aria-label={saved ? "전시 저장 취소" : "전시 저장"}
        title={label}
        className={cn(
          "inline-flex items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50",
          variant === "icon"
            ? "h-8 w-8"
            : "h-8 gap-1 px-1 text-[11px] tracking-wide",
        )}
      >
        <Bookmark
          className={cn("h-3.5 w-3.5", saved && "fill-current text-foreground")}
          strokeWidth={1.6}
        />
        {variant === "label" ? <span>{label}</span> : null}
      </button>
      {error && variant === "label" ? (
        <p className="max-w-[9.5rem] text-right text-[11px] leading-relaxed text-destructive">
          {error}
        </p>
      ) : null}
      {error ? <span className="sr-only">{error}</span> : null}
    </div>
  );
}
