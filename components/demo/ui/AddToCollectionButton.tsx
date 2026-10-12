"use client";

// Frozen Wanted demo behavior

import {
  addArtworkToCollection,
  getCollections,
  UserLibraryError,
  type UserCollection,
} from "@/lib/user-library";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useState } from "react";

type AddToCollectionButtonProps = {
  label?: string;
  className?: string;
  buttonClassName?: string;
  disabled?: boolean;
} & (
  | {
      artworkId: string;
      onAddToCollection?: never;
    }
  | {
      artworkId?: never;
      onAddToCollection: (collection: UserCollection) => Promise<void>;
    }
);

export function AddToCollectionButton({
  artworkId,
  onAddToCollection,
  label = "컬렉션에 추가",
  className,
  buttonClassName,
  disabled = false,
}: AddToCollectionButtonProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [collections, setCollections] = useState<UserCollection[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function openSheet() {
    if (disabled) {
      return;
    }
    setOpen(true);
    setLoading(true);
    setMessage(null);
    setError(null);
    try {
      const next = await getCollections();
      setCollections(next);
    } catch {
      setError("컬렉션 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }

  async function selectCollection(collection: UserCollection) {
    if (pendingId) {
      return;
    }

    setPendingId(collection.id);
    setMessage(null);
    setError(null);
    try {
      if (artworkId) {
        await addArtworkToCollection(collection.id, artworkId);
      } else if (onAddToCollection) {
        await onAddToCollection(collection);
      }
      setMessage(`${collection.name}에 담았어요.`);
    } catch (caught) {
      if (caught instanceof UserLibraryError) {
        setError(caught.message);
      } else if (caught instanceof Error && caught.message) {
        setError(caught.message);
      } else {
        setError("컬렉션에 담지 못했어요. 잠시 후 다시 시도해 주세요.");
      }
    } finally {
      setPendingId(null);
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          void openSheet();
        }}
        className={cn(
          buttonClassName ??
            "min-h-9 text-sm tracking-wide text-foreground/80 underline decoration-border underline-offset-4 hover:text-foreground",
          "disabled:opacity-50",
          className,
        )}
      >
        {label}
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <button
            type="button"
            aria-label="닫기"
            className="absolute inset-0 bg-black/30"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-to-collection-title"
            className="app-sheet-panel relative z-10 rounded-t-lg bg-[hsl(var(--background))] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 shadow-[0_-8px_24px_hsl(28_16%_16%/0.08)]"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
            <div className="flex items-center justify-between">
              <h2
                id="add-to-collection-title"
                className="font-serif text-[1.15rem] leading-snug"
              >
                컬렉션에 추가
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs tracking-wide text-muted-foreground hover:text-foreground"
              >
                닫기
              </button>
            </div>

            {loading ? (
              <div className="mt-5 space-y-2">
                <div className="h-12 bg-stone-200/60" />
                <div className="h-12 bg-stone-200/60" />
              </div>
            ) : collections.length === 0 ? (
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                아직 만든 컬렉션이 없어요.{" "}
                <Link href="/collections" className="underline underline-offset-4">
                  컬렉션 페이지
                </Link>
                에서 새로 만들 수 있어요.
              </p>
            ) : (
              <ul className="mt-4 max-h-[50vh] divide-y divide-border/70 overflow-y-auto border-y border-border/70">
                {collections.map((collection) => (
                  <li key={collection.id}>
                    <button
                      type="button"
                      disabled={pendingId !== null}
                      onClick={() => {
                        void selectCollection(collection);
                      }}
                      className="flex w-full items-center justify-between gap-3 py-3 text-left disabled:opacity-60"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-serif text-[15px] leading-snug">
                          {collection.name}
                        </span>
                        {collection.description ? (
                          <span className="mt-0.5 block truncate text-[12px] text-muted-foreground">
                            {collection.description}
                          </span>
                        ) : null}
                      </span>
                      <span className="shrink-0 text-[12px] text-muted-foreground">
                        {collection.artworkCount}점
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {message ? (
              <p className="mt-4 text-sm text-foreground/80">{message}</p>
            ) : null}
            {error ? (
              <p className="mt-4 text-sm text-destructive">{error}</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
