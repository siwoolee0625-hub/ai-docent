import { DemoTasteClient } from "@/components/demo/DemoTasteClient";
import { PageHeader } from "@/components/PageHeader";
import { TasteStarterRetakeLink } from "@/components/TasteStarterCta";
import {
  TasteArtworkRecommendations,
  TasteExhibitionRecommendations,
  TasteProfileBody,
} from "@/components/TasteView";
import TasteLoading from "@/app/taste/loading";
import type { Artwork } from "@/lib/artwork";
import { RECOMMENDATION_MIN_FAVORITES } from "@/lib/artwork-recommendations";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import type { Exhibition } from "@/lib/exhibition";
import { listPublicExhibitions } from "@/lib/supabase-exhibitions";
import { listCatalogIndex } from "@/lib/supabase-artworks";
import { loadTasteStarterStatus } from "@/lib/taste-starter.server";
import {
  loadTasteArtworkRecommendations,
  loadTasteExhibitionRecommendations,
  loadTasteFavorites,
  loadTasteProfile,
} from "@/lib/taste-page.server";
import { io } from "next/cache";
import { Suspense } from "react";

export default function TastePage() {
  return (
    <Suspense fallback={<TasteLoading />}>
      <TasteRoute />
    </Suspense>
  );
}

async function TasteRoute() {
  await io();
  if (await isDemoModeServer()) {
    const [catalog, exhibitions] = await Promise.all([
      listCatalogIndex().catch(() => [] as Artwork[]),
      loadExhibitions(),
    ]);
    return <DemoTasteClient catalog={catalog} exhibitions={exhibitions} />;
  }

  return (
    <div className="page-screen">
      <PageHeader sans title="나의 미술 취향" />
      <Suspense fallback={<TasteSectionSkeleton />}>
        <TasteProfileSection />
      </Suspense>
      <Suspense fallback={<TasteSectionSkeleton />}>
        <TasteArtworkSection />
      </Suspense>
      <Suspense fallback={null}>
        <TasteExhibitionSection />
      </Suspense>
      <Suspense fallback={null}>
        <TasteRetakeSection />
      </Suspense>
    </div>
  );
}

async function TasteProfileSection() {
  const { profile, loadError, starterStatus } = await loadTasteProfile();
  return (
    <TasteProfileBody
      profile={profile}
      loadError={loadError}
      starterStatus={starterStatus}
    />
  );
}

async function TasteArtworkSection() {
  const favorites = await loadTasteFavorites();
  if (
    favorites.error ||
    favorites.favorites.length < RECOMMENDATION_MIN_FAVORITES
  ) {
    return null;
  }
  const recommendations = await loadTasteArtworkRecommendations();
  return <TasteArtworkRecommendations recommendations={recommendations} />;
}

async function TasteExhibitionSection() {
  const favorites = await loadTasteFavorites();
  if (
    favorites.error ||
    favorites.favorites.length < RECOMMENDATION_MIN_FAVORITES
  ) {
    return null;
  }
  const { items, hasExhibitions } = await loadTasteExhibitionRecommendations();
  return (
    <TasteExhibitionRecommendations items={items} hasCatalog={hasExhibitions} />
  );
}

async function TasteRetakeSection() {
  const favorites = await loadTasteFavorites();
  if (favorites.error) {
    return null;
  }
  const profile = (await loadTasteProfile()).profile;
  if (!profile?.ready) {
    return null;
  }
  await loadTasteStarterStatus();
  return (
    <TasteStarterRetakeLink className="mt-8 inline-block min-h-9 text-[12px] tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground" />
  );
}

function TasteSectionSkeleton() {
  return (
    <div className="mt-6 space-y-3" aria-hidden>
      <div className="h-4 w-24 animate-pulse bg-stone-200/30" />
      <div className="h-16 animate-pulse bg-stone-200/30" />
    </div>
  );
}

async function loadExhibitions(): Promise<Exhibition[]> {
  try {
    return await listPublicExhibitions();
  } catch {
    return [];
  }
}
