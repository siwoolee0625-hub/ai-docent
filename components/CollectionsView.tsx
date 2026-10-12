"use client";

import { ArtworkGrid } from "@/components/ArtworkGrid";
import { ArtworkCardSkeleton } from "@/components/HomeFeedSkeletons";
import { LogoutButton } from "@/components/logout-button";
import { PageHeader } from "@/components/PageHeader";
import { ReflectionJournalSection } from "@/components/ReflectionJournalSection";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PERSONAL_ARTWORK_DEFAULT_TITLE } from "@/lib/artwork-identify-types";
import type { Artwork } from "@/lib/artwork";
import {
  deletePersonalArtwork,
  listPersonalArtworks,
  PERSONAL_ARTWORK_DELETE_CONFIRM,
  PERSONAL_ARTWORK_DELETE_ERROR,
  PERSONAL_ARTWORK_DELETE_STORAGE_WARNING,
  personalArtworkDisplayTitle,
  personalArtworkUserProvidedLabel,
  PersonalArtworkError,
  type PersonalArtwork,
} from "@/lib/personal-artworks";
import {
  COLLECTION_CREATE_ERROR,
  createCollection,
  getCollections,
  getFavorites,
  UserLibraryError,
  type UserCollection,
} from "@/lib/user-library";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";

export function CollectionsView() {
  const [favorites, setFavorites] = useState<Artwork[]>([]);
  const [personalArtworks, setPersonalArtworks] = useState<PersonalArtwork[]>([]);
  const [collections, setCollections] = useState<UserCollection[]>([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteNotice, setDeleteNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [nextFavorites, nextCollections, nextPersonal] = await Promise.all([
        getFavorites(),
        getCollections(),
        listPersonalArtworks().catch(() => [] as PersonalArtwork[]),
      ]);
      setFavorites(nextFavorites);
      setCollections(nextCollections);
      setPersonalArtworks(nextPersonal);
      setLoadError(null);
    } catch {
      setLoadError("목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError("컬렉션 이름을 입력해 주세요.");
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      const created = await createCollection(trimmedName, description);
      setCollections((current) => [created, ...current]);
      setName("");
      setDescription("");
      setCreating(false);
    } catch (caught) {
      if (caught instanceof UserLibraryError && caught.code === "validation") {
        setFormError(caught.message);
      } else {
        setFormError(COLLECTION_CREATE_ERROR);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-screen">
      <PageHeader sans eyebrow="보관함" title="모아둔 작품" />

      {loadError ? (
        <p className="mb-4 mt-3.5 text-[13px] leading-relaxed text-muted-foreground">{loadError}</p>
      ) : null}

      <section className="mt-4">
        <h2 className="font-medium text-[1.1rem] leading-snug">
          저장한 작품
        </h2>
        <div className="mt-3.5">
          {ready ? (
            favorites.length > 0 ? (
              <ArtworkGrid artworks={favorites} />
            ) : (
              <p className="text-[13px] leading-relaxed text-muted-foreground">
                아직 저장한 작품이 없어요.
              </p>
            )
          ) : (
            <ArtworkGridSkeleton />
          )}
        </div>
      </section>

      {deleteNotice ? (
        <p className="mt-6 text-[13px] leading-relaxed text-muted-foreground">
          {deleteNotice}
        </p>
      ) : null}

      {personalArtworks.length > 0 ? (
        <section className="mt-6">
          <h2 className="font-medium text-[1.1rem] leading-snug">
            내가 발견한 작품
          </h2>
          <ul className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-5">
            {personalArtworks.map((item) => (
              <DiscoveredArtworkCard
                key={item.id}
                item={item}
                onRemoved={(id) => {
                  setPersonalArtworks((current) =>
                    current.filter((artwork) => artwork.id !== id),
                  );
                }}
                onNotice={setDeleteNotice}
              />
            ))}
          </ul>
        </section>
      ) : null}

      <ReflectionJournalSection />

      <section className="mt-6">
        <Link href="/visits" className="block py-1">
          <h2 className="font-medium text-[1.1rem] leading-snug">
            나의 관람 기록
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            전시장에서 본 작품을 다시 살펴보세요.
          </p>
        </Link>
      </section>

      <section className="mt-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-medium text-[1.1rem] leading-snug">
            내 컬렉션
          </h2>
          <button
            type="button"
            onClick={() => {
              setCreating((open) => !open);
              setFormError(null);
            }}
            className="min-h-9 text-xs tracking-wide text-foreground/80 underline decoration-border underline-offset-4 hover:text-foreground"
          >
            새 컬렉션
          </button>
        </div>

        {creating ? (
          <form
            onSubmit={(event) => {
              void handleCreate(event);
            }}
            className="mt-3.5 border-y border-border/80 py-4"
          >
            <div className="space-y-2">
              <Label htmlFor="collection-name">컬렉션 이름</Label>
              <Input
                id="collection-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="예: 밤에 보고 싶은 그림"
                required
              />
            </div>
            <div className="mt-4 space-y-2">
              <Label htmlFor="collection-description">설명</Label>
              <textarea
                id="collection-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="선택 사항"
                rows={3}
                className="mt-2 min-h-[4.5rem] w-full border border-border bg-transparent px-3 py-2 text-base outline-none placeholder:text-muted-foreground focus:border-foreground"
              />
            </div>
            {formError ? (
              <p className="mt-3 text-[13px] text-destructive">{formError}</p>
            ) : null}
            <button
              type="submit"
              disabled={submitting}
              className="mt-4 min-h-9 text-sm tracking-wide text-foreground underline decoration-border underline-offset-4 disabled:opacity-50"
            >
              {submitting ? "만드는 중..." : "만들기"}
            </button>
          </form>
        ) : null}

        <div className="mt-4">
          {ready ? (
            collections.length > 0 ? (
              <ul className="space-y-2.5">
                {collections.map((collection) => (
                  <li key={collection.id}>
                    <Link
                      href={`/collections/${collection.id}`}
                      className="block border-b border-border py-3.5"
                    >
                      <p className="break-keep font-serif text-[17px] leading-snug">
                        {collection.name}
                      </p>
                      {collection.description ? (
                        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                          {collection.description}
                        </p>
                      ) : null}
                      <p className="mt-1.5 text-[12px] text-muted-foreground">
                        작품 {collection.artworkCount}점
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] leading-relaxed text-muted-foreground">
                아직 만든 컬렉션이 없어요.
              </p>
            )
          ) : (
            <div className="space-y-2.5">
              <div className="museum-card min-h-[5.25rem] animate-pulse bg-stone-200/35" />
              <div className="museum-card min-h-[5.25rem] animate-pulse bg-stone-200/35" />
            </div>
          )}
        </div>
      </section>

      <div className="mt-10">
        <LogoutButton />
      </div>
    </div>
  );
}

function DiscoveredArtworkCard({
  item,
  onRemoved,
  onNotice,
}: {
  item: PersonalArtwork;
  onRemoved: (id: string) => void;
  onNotice: (message: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userProvided = personalArtworkUserProvidedLabel(item);

  async function removeFromList() {
    setMenuOpen(false);
    if (!window.confirm(PERSONAL_ARTWORK_DELETE_CONFIRM)) {
      return;
    }
    setPending(true);
    setError(null);
    try {
      const result = await deletePersonalArtwork(item.id);
      onRemoved(item.id);
      if (!result.storageRemoved) {
        onNotice(PERSONAL_ARTWORK_DELETE_STORAGE_WARNING);
      }
    } catch (caught) {
      setError(
        caught instanceof PersonalArtworkError
          ? caught.message
          : PERSONAL_ARTWORK_DELETE_ERROR,
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="min-w-0">
      <article>
        <div className="relative">
          <div className="aspect-[3/4] overflow-hidden bg-[hsl(36_22%_92%)]">
          {item.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image_url}
              alt={personalArtworkDisplayTitle(item)}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full items-center justify-center px-3 text-center text-[12px] text-muted-foreground">
              사진
            </span>
          )}
          </div>
          <div className="absolute right-1.5 top-1.5 z-10">
            <button
              type="button"
              className="bg-[hsl(var(--background)/0.9)] px-2 py-1 text-[11px] text-foreground"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              disabled={pending}
              onClick={() => setMenuOpen((open) => !open)}
            >
              더보기
            </button>
            {menuOpen ? (
              <div
                role="menu"
                className="mt-1 border border-border bg-background p-1"
              >
                <button
                  type="button"
                  role="menuitem"
                  className="block w-full px-2 py-1.5 text-left text-[12px]"
                  disabled={pending}
                  onClick={() => {
                    void removeFromList();
                  }}
                >
                  목록에서 삭제
                </button>
              </div>
            ) : null}
          </div>
        </div>
        <p className="mt-2.5 line-clamp-2 break-keep text-[15px] leading-snug">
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
        {error ? (
          <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
            {error}
          </p>
        ) : null}
      </article>
    </li>
  );
}

function ArtworkGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5">
      <ArtworkCardSkeleton />
      <ArtworkCardSkeleton />
    </div>
  );
}
