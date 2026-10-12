"use client";

// FROZEN WANTED DEMO — do not modify unless explicitly requested

import { TasteView } from "@/components/demo/DemoTasteView";
import { pickFamousExploreArtworks } from "@/lib/artwork-discovery";
import {
  recommendArtworks,
  TASTE_RECOMMENDATION_LIMIT,
} from "@/lib/artwork-recommendations";
import type { Artwork } from "@/lib/artwork";
import type { Exhibition } from "@/lib/exhibition";
import {
  recommendExhibitions,
  TASTE_EXHIBITION_LIMIT,
} from "@/lib/exhibition-recommendations";
import { buildTasteProfile } from "@/lib/taste-profile";
import { getFavorites } from "@/lib/user-library";
import { useEffect, useMemo, useState } from "react";

const SAMPLE_REASON = "체험용 샘플 · 저장한 작품의 취향이 아니에요";

type TasteDemoClientProps = {
  catalog: Artwork[];
  exhibitions: Exhibition[];
};

export function DemoTasteClient({
  catalog,
  exhibitions,
}: TasteDemoClientProps) {
  const [favorites, setFavorites] = useState<Artwork[]>([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const next = await getFavorites();
        if (!cancelled) {
          setFavorites(next);
          setLoadError(null);
        }
      } catch {
        if (!cancelled) {
          setFavorites([]);
          setLoadError("저장한 작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
        }
      } finally {
        if (!cancelled) {
          setReady(true);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const profile = useMemo(
    () => (ready ? buildTasteProfile(favorites) : null),
    [favorites, ready],
  );

  const artworkRecommendations = useMemo(
    () =>
      recommendArtworks(favorites, catalog, {
        limit: TASTE_RECOMMENDATION_LIMIT * 3,
      }),
    [catalog, favorites],
  );

  const exhibitionRecommendations = useMemo(
    () =>
      recommendExhibitions(favorites, exhibitions, {
        limit: TASTE_EXHIBITION_LIMIT,
      }).filter((item) => item.personalized),
    [exhibitions, favorites],
  );

  const sampleArtworkRecommendations = useMemo(() => {
    if (profile?.ready) {
      return [];
    }
    return pickFamousExploreArtworks(catalog, TASTE_RECOMMENDATION_LIMIT).map(
      (artwork) => ({
        artwork,
        reason: SAMPLE_REASON,
      }),
    );
  }, [catalog, profile?.ready]);

  if (!ready) {
    return (
      <TasteView
        profile={null}
        loadError={null}
        artworkRecommendations={[]}
        exhibitionRecommendations={[]}
        hasExhibitions={exhibitions.length > 0}
      />
    );
  }

  return (
    <TasteView
      profile={profile}
      loadError={loadError}
      artworkRecommendations={artworkRecommendations}
      exhibitionRecommendations={exhibitionRecommendations}
      hasExhibitions={exhibitions.length > 0}
      sampleArtworkRecommendations={sampleArtworkRecommendations}
    />
  );
}
