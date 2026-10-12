"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";

export type ExploreFilterOption = {
  value: string;
  label: string;
};

type ExploreFilterSheetProps = {
  open: boolean;
  title: string;
  options: ExploreFilterOption[];
  value: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyLabel?: string;
  size?: "default" | "comfortable";
  onSelect: (value: string) => void;
  onClose: () => void;
};

export function ExploreFilterSheet({
  open,
  title,
  options,
  value,
  searchable = false,
  searchPlaceholder = "검색",
  emptyLabel = "해당하는 항목이 없어요.",
  size = "default",
  onSelect,
  onClose,
}: ExploreFilterSheetProps) {
  const titleId = useId();
  const searchId = useId();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) {
      return;
    }

    setQuery("");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const visibleOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return options;
    }
    return options.filter((option) =>
      option.label.toLowerCase().includes(normalized),
    );
  }, [options, query]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        aria-label="닫기"
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="app-sheet-panel relative z-10 rounded-t-lg bg-[hsl(var(--background))] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 shadow-[0_-8px_24px_hsl(28_16%_16%/0.08)]"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
        <div className="flex items-center justify-between gap-4">
          <h2 id={titleId} className="min-w-0 break-words font-medium text-[1.15rem] leading-snug">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-9 text-xs tracking-wide text-muted-foreground hover:text-foreground"
          >
            닫기
          </button>
        </div>

        {searchable ? (
          <label htmlFor={searchId} className="mt-4 block">
            <span className="sr-only">{searchPlaceholder}</span>
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              className="h-10 w-full border-b border-border bg-transparent text-sm outline-none placeholder:text-muted-foreground/80 focus:border-foreground"
            />
          </label>
        ) : null}

        {visibleOptions.length === 0 ? (
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            {emptyLabel}
          </p>
        ) : (
          <ul className="mt-2 max-h-[55vh] overflow-y-auto">
            {visibleOptions.map((option) => {
              const selected = option.value === value;
              return (
                <li key={option.value} className="border-b border-border/60 last:border-b-0">
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(option.value);
                      onClose();
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 text-left",
                      size === "comfortable"
                        ? "min-h-14 py-4 text-base"
                        : "py-3.5 text-sm",
                    )}
                  >
                    <span className={cn(selected ? "text-foreground" : "text-foreground/85")}>
                      {option.label}
                    </span>
                    {selected ? (
                      <Check className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
