"use client";

// FROZEN WANTED DEMO — do not modify unless explicitly requested

import { ArtworkCard } from "@/components/demo/ui/ArtworkCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PERSONAL_ARTWORK_DEFAULT_TITLE } from "@/lib/artwork-identify-types";
import {
  personalArtworkDisplayTitle,
  personalArtworkUserProvidedLabel,
  type PersonalArtwork,
} from "@/lib/personal-artworks";
import {
  COLLECTION_DELETE_ERROR,
  COLLECTION_ITEM_REMOVE_ERROR,
  COLLECTION_UNAVAILABLE,
  COLLECTION_UPDATE_ERROR,
  deleteCollection,
  getCollectionDetail,
  removeArtworkFromCollection,
  removePersonalArtworkFromCollection,
  updateCollection,
  UserLibraryError,
  type CollectionItem,
  type UserCollection,
} from "@/lib/user-library";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";

type CollectionDetailViewProps = {
  collectionId: string;
};

export function DemoCollectionDetailView({
  collectionId,
}: CollectionDetailViewProps) {
  const router = useRouter();
  const [collection, setCollection] = useState<UserCollection | null>(null);
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const detail = await getCollectionDetail(collectionId);
      if (!detail) {
        setUnavailable(true);
        setCollection(null);
        setItems([]);
        return;
      }
      setCollection(detail.collection);
      setItems(detail.items);
      setName(detail.collection.name);
      setDescription(detail.collection.description ?? "");
      setUnavailable(false);
    } catch (caught) {
      if (caught instanceof UserLibraryError && caught.code === "not_found") {
        setUnavailable(true);
      } else {
        setUnavailable(true);
      }
    } finally {
      setReady(true);
    }
  }, [collectionId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("컬렉션 이름을 입력해 주세요.");
      return;
    }

    setPending(true);
    setError(null);
    try {
      const updated = await updateCollection(collectionId, {
        name: trimmedName,
        description,
      });
      setCollection((current) =>
        current
          ? {
              ...updated,
              artworkCount: current.artworkCount,
            }
          : updated,
      );
      setEditing(false);
    } catch (caught) {
      if (caught instanceof UserLibraryError && caught.code === "validation") {
        setError(caught.message);
      } else if (caught instanceof UserLibraryError && caught.code === "not_found") {
        setUnavailable(true);
      } else {
        setError(COLLECTION_UPDATE_ERROR);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "이 컬렉션을 삭제할까요? 작품 원본은 삭제되지 않습니다.",
    );
    if (!confirmed) {
      return;
    }

    setPending(true);
    setError(null);
    try {
      await deleteCollection(collectionId);
      router.push("/collections");
    } catch {
      setError(COLLECTION_DELETE_ERROR);
      setPending(false);
    }
  }

  async function handleRemove(item: CollectionItem) {
    if (removingId) {
      return;
    }

    const itemKey = collectionItemKey(item);
    setRemovingId(itemKey);
    setError(null);
    try {
      if (item.kind === "catalog") {
        await removeArtworkFromCollection(collectionId, item.artwork.id);
      } else {
        await removePersonalArtworkFromCollection(
          collectionId,
          item.personalArtwork.id,
        );
      }
      setItems((current) =>
        current.filter((currentItem) => collectionItemKey(currentItem) !== itemKey),
      );
      setCollection((current) =>
        current
          ? { ...current, artworkCount: Math.max(0, current.artworkCount - 1) }
          : current,
      );
    } catch {
      setError(COLLECTION_ITEM_REMOVE_ERROR);
    } finally {
      setRemovingId(null);
    }
  }

  if (!ready) {
    return (
    <div className="px-5 pb-4 pt-6">
      <Link
        href="/collections"
        className="inline-flex min-h-9 items-center text-xs tracking-wide text-muted-foreground hover:text-foreground"
      >
        뒤로
      </Link>
      <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5">
        <div className="aspect-[3/4] animate-pulse bg-[hsl(36_22%_92%)]" />
        <div className="aspect-[3/4] animate-pulse bg-[hsl(36_22%_92%)]" />
      </div>
    </div>
    );
  }

  if (unavailable || !collection) {
    return (
      <div className="px-5 pb-4 pt-6">
        <Link
          href="/collections"
          className="inline-flex min-h-9 items-center text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
        <h1 className="mt-4 break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
          컬렉션
        </h1>
        <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
          {COLLECTION_UNAVAILABLE}
        </p>
      </div>
    );
  }

  return (
    <div className="px-5 pb-4 pt-6">
      <div className="flex items-center justify-between">
        <Link
          href="/collections"
          className="inline-flex min-h-9 items-center text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              setEditing((open) => !open);
              setError(null);
              setName(collection.name);
              setDescription(collection.description ?? "");
            }}
            className="inline-flex min-h-9 items-center text-xs tracking-wide text-muted-foreground hover:text-foreground"
          >
            수정
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              void handleDelete();
            }}
            className="inline-flex min-h-9 items-center text-xs tracking-wide text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            삭제
          </button>
        </div>
      </div>

      <header className="mt-4">
        <p className="text-[10px] tracking-[0.28em] text-muted-foreground">
          컬렉션
        </p>
        <h1 className="mt-1.5 break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
          {collection.name}
        </h1>
        {collection.description ? (
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            {collection.description}
          </p>
        ) : null}
        <p className="mt-1.5 text-[12px] text-muted-foreground">
          작품 {collection.artworkCount}점
        </p>
      </header>

      {editing ? (
        <form
          onSubmit={(event) => {
            void handleSave(event);
          }}
          className="mt-4 border-y border-border/80 py-4"
        >
          <div className="space-y-2">
            <Label htmlFor="edit-collection-name">컬렉션 이름</Label>
            <Input
              id="edit-collection-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>
          <div className="mt-4 space-y-2">
            <Label htmlFor="edit-collection-description">설명</Label>
            <textarea
              id="edit-collection-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
                className="mt-2 min-h-[4.5rem] w-full border border-border bg-transparent px-3 py-2 text-base outline-none placeholder:text-muted-foreground focus:border-foreground"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="mt-4 min-h-9 text-sm tracking-wide text-foreground underline decoration-border underline-offset-4 disabled:opacity-50"
          >
            저장
          </button>
        </form>
      ) : null}

      {error ? (
        <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">{error}</p>
      ) : null}

      <section className="mt-5">
        {items.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-5">
            {items.map((item) => (
              <div key={collectionItemKey(item)} className="relative min-w-0">
                {item.kind === "catalog" ? (
                  <ArtworkCard artwork={item.artwork} />
                ) : (
                  <PersonalCollectionCard item={item.personalArtwork} />
                )}
                <button
                  type="button"
                  disabled={removingId !== null}
                  onClick={() => {
                    void handleRemove(item);
                  }}
                  className="absolute right-2 top-2 z-10 min-h-8 rounded-full border border-border bg-[hsl(var(--background))] px-2.5 text-[11px] tracking-wide text-foreground/80 disabled:opacity-50"
                >
                  빼기
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            아직 이 컬렉션에 작품이 없어요.
          </p>
        )}
      </section>
    </div>
  );
}

function collectionItemKey(item: CollectionItem): string {
  return item.kind === "catalog"
    ? `catalog:${item.artwork.id}`
    : `personal:${item.personalArtwork.id}`;
}

function PersonalCollectionCard({ item }: { item: PersonalArtwork }) {
  const title = personalArtworkDisplayTitle(item);
  const userProvided = personalArtworkUserProvidedLabel(item);

  return (
    <article>
      <div className="relative aspect-[3/4] overflow-hidden bg-[hsl(36_22%_92%)]">
        {item.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image_url}
            alt={title}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full items-center justify-center px-3 text-center text-[12px] text-muted-foreground">
            사진
          </span>
        )}
      </div>
      <p className="mt-2.5 line-clamp-2 break-keep font-serif text-[15px] leading-snug">
        {PERSONAL_ARTWORK_DEFAULT_TITLE}
      </p>
      {userProvided ? (
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          {userProvided}
        </p>
      ) : null}
      {item.visual_summary ? (
        <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
          {item.visual_summary}
        </p>
      ) : null}
    </article>
  );
}
