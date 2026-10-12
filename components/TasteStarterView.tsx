"use client";

import {
  saveTasteStarterAction,
  skipTasteStarterAction,
} from "@/app/taste/actions";
import { ArtworkImage } from "@/components/ArtworkImage";
import { PageHeader } from "@/components/PageHeader";
import {
  artworkDisplayArtist,
  artworkDisplayTitle,
  artworkImageAlt,
  type Artwork,
} from "@/lib/artwork";
import { getArtworkImageUrls } from "@/lib/artwork-image";
import {
  TASTE_STARTER_MAX_SELECTIONS,
  TASTE_STARTER_MIN_SELECTIONS,
} from "@/lib/taste-starter";
import { useSavedArtworks } from "@/lib/use-saved-artworks";
import { cn } from "@/lib/utils";
import { markOnboardingComplete } from "@/lib/onboarding";
import { createClient } from "@/lib/supabase/client";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type TasteStarterEntry = "onboarding" | "manage";

type TasteStarterViewProps = {
  artworks: Artwork[];
  savedIds: string[];
  entry?: TasteStarterEntry;
};

export function TasteStarterView({
  artworks,
  savedIds,
  entry = "manage",
}: TasteStarterViewProps) {
  const router = useRouter();
  const { markSaved } = useSavedArtworks();
  const initialSelected = useMemo(
    () => initialSelection(artworks, savedIds),
    [artworks, savedIds],
  );
  const [selected, setSelected] = useState<string[]>(initialSelected);
  const [saving, setSaving] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [maxHint, setMaxHint] = useState(false);

  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const selectedCount = selected.length;
  const canSave =
    selectedCount >= TASTE_STARTER_MIN_SELECTIONS &&
    selectedCount <= TASTE_STARTER_MAX_SELECTIONS &&
    !saving &&
    !skipping;

  function toggleArtwork(artworkId: string) {
    setError(null);
    setSelected((current) => {
      if (current.includes(artworkId)) {
        setMaxHint(false);
        return current.filter((id) => id !== artworkId);
      }
      if (current.length >= TASTE_STARTER_MAX_SELECTIONS) {
        setMaxHint(true);
        return current;
      }
      setMaxHint(false);
      return [...current, artworkId];
    });
  }

  async function handleSave() {
    if (!canSave) {
      return;
    }
    setSaving(true);
    setError(null);
    const result = await saveTasteStarterAction(selected);
    if (!result.ok) {
      setSaving(false);
      setError(result.error);
      return;
    }
    markSaved(result.savedIds);
    setSaved(true);
    window.setTimeout(() => {
      void finish(entry === "onboarding" ? "/home" : "/taste");
    }, 1100);
  }

  async function handleSkip() {
    if (saving || skipping) {
      return;
    }
    setSkipping(true);
    setError(null);
    const result = await skipTasteStarterAction();
    if (!result.ok) {
      setSkipping(false);
      setError(result.error);
      return;
    }
    if (entry === "onboarding") {
      await finish("/home");
      return;
    }
    if (window.history.length > 1) {
      router.back();
      router.refresh();
      return;
    }
    router.replace("/taste");
    router.refresh();
  }

  async function finish(path: "/home" | "/taste") {
    if (entry === "onboarding") {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (data.user?.id) {
        markOnboardingComplete(data.user.id);
      }
    }
    router.replace(path);
    router.refresh();
  }

  if (saved) {
    return (
      <div className="page-screen">
        <PageHeader sans title="취향을 저장했어요" />
        <p className="mt-3 max-w-[22rem] text-[13px] leading-relaxed text-muted-foreground">
          저장한 작품을 바탕으로 추천을 준비하고 있어요.
        </p>
      </div>
    );
  }

  return (
    <div className="page-screen">
      <PageHeader sans
        title="마음에 드는 작품을 골라보세요"
        description="작품을 5개 이상 고르면 취향에 맞는 추천을 더 잘 받을 수 있어요."
      />

      {artworks.length === 0 ? (
        <p className="mt-6 text-[13px] leading-relaxed text-muted-foreground">
          작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      ) : (
        <>
          <p className="mt-5 text-[12px] tracking-wide text-muted-foreground">
            {selectedCount}/{TASTE_STARTER_MAX_SELECTIONS}
          </p>
          {maxHint ? (
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              최대 {TASTE_STARTER_MAX_SELECTIONS}점까지 고를 수 있어요.
            </p>
          ) : null}

          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5">
            {artworks.map((artwork) => (
              <li key={artwork.id}>
                <TasteStarterTile
                  artwork={artwork}
                  selected={selectedSet.has(artwork.id)}
                  onToggle={() => toggleArtwork(artwork.id)}
                />
              </li>
            ))}
          </ul>

          <div className="sticky bottom-0 z-10 -mx-5 mt-8 border-t border-border/70 bg-background px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              {entry === "manage"
                ? "고른 작품만 저장 목록에 추가돼요. 이미 저장한 작품, 컬렉션, 감상은 지워지지 않아요."
                : "선택한 작품은 저장한 작품에 추가돼요."}
            </p>
            {error ? (
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                {error}
              </p>
            ) : null}
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={!canSave}
              className="mt-3 min-h-11 w-full border-b border-foreground text-[14px] tracking-wide disabled:border-border disabled:text-muted-foreground"
            >
              {saving ? "저장하는 중…" : "취향 저장하기"}
            </button>
            <button
              type="button"
              onClick={() => void handleSkip()}
              disabled={saving || skipping}
              className="mt-2 min-h-9 w-full text-[12px] tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground disabled:opacity-50"
            >
              나중에 할게요
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function TasteStarterTile({
  artwork,
  selected,
  onToggle,
}: {
  artwork: Artwork;
  selected: boolean;
  onToggle: () => void;
}) {
  const imageUrls = getArtworkImageUrls(artwork, "card");
  const title = artworkDisplayTitle(artwork);

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className="block w-full min-w-0 text-left"
    >
      <div
        className={cn(
          "relative aspect-[3/4] overflow-hidden bg-[hsl(36_22%_92%)]",
          selected && "ring-1 ring-foreground",
        )}
      >
        <ArtworkImage
          imageUrls={imageUrls}
          alt={artworkImageAlt(artwork)}
          sizes="(max-width: 480px) 50vw, 240px"
          className="object-cover"
          displaySize="card"
          fallbackLabel={title}
        />
        {selected ? (
          <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center bg-foreground text-background">
            <Check className="h-3.5 w-3.5" strokeWidth={2.25} />
          </span>
        ) : null}
      </div>
      <p className="mt-2.5 line-clamp-2 break-keep text-[15px] leading-snug text-foreground">
        {title}
      </p>
      <p className="mt-1 truncate text-[12px] tracking-wide text-muted-foreground">
        {artworkDisplayArtist(artwork)}
      </p>
    </button>
  );
}

function initialSelection(artworks: Artwork[], savedIds: string[]): string[] {
  const saved = new Set(savedIds);
  const selected: string[] = [];
  for (const artwork of artworks) {
    if (!saved.has(artwork.id)) {
      continue;
    }
    selected.push(artwork.id);
    if (selected.length >= TASTE_STARTER_MAX_SELECTIONS) {
      break;
    }
  }
  return selected;
}
