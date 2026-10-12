import ArtistLoading from "@/app/artist/[id]/loading";
import { ArtistDetailView } from "@/components/ArtistDetailView";
import { ArtworkDataUnavailable } from "@/components/ArtworkDataUnavailable";
import { isArtworkUuid } from "@/lib/artwork";
import {
  pickCatalogArtworksForArtistProfile,
} from "@/lib/artwork-related";
import { artistProfileDisplayName } from "@/lib/exhibition";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import {
  getExploreBrowseCatalog,
  getExploreIndexedCatalog,
} from "@/lib/explore-data";
import { timeServerLoad } from "@/lib/perf";
import {
  ARTWORKS_UNAVAILABLE_MESSAGE,
  ArtworkStoreError,
  getPublicArtistProfileById,
} from "@/lib/supabase-artworks";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type ArtistPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: ArtistPageProps): Promise<Metadata> {
  const { id } = await params;
  if (!isArtworkUuid(id)) {
    return { title: "작가를 찾을 수 없습니다" };
  }

  try {
    const profile = await getPublicArtistProfileById(id);
    if (!profile) {
      return { title: "작가를 찾을 수 없습니다" };
    }
    return {
      title: artistProfileDisplayName(profile),
    };
  } catch {
    return { title: "작가 자료를 불러올 수 없습니다" };
  }
}

export default function ArtistPage({ params }: ArtistPageProps) {
  return (
    <Suspense fallback={<ArtistLoading />}>
      <ArtistFromSupabase params={params} />
    </Suspense>
  );
}

async function ArtistFromSupabase({ params }: ArtistPageProps) {
  const { id } = await params;
  if (!isArtworkUuid(id)) {
    notFound();
  }

  try {
    const profile = await getPublicArtistProfileById(id);
    if (!profile) {
      notFound();
    }

    const isDemo = await isDemoModeServer();
    const artworks = await timeServerLoad("artist catalog works", async () => {
      const catalog = isDemo
        ? await getExploreIndexedCatalog()
        : await getExploreBrowseCatalog();
      return pickCatalogArtworksForArtistProfile(
        profile,
        catalog.items.map((item) => item.artwork),
      );
    });

    return (
      <ArtistDetailView
        profile={profile}
        artworks={artworks}
        includeKnowledgeWorks={!isDemo}
      />
    );
  } catch (error) {
    const message =
      error instanceof ArtworkStoreError
        ? error.message
        : ARTWORKS_UNAVAILABLE_MESSAGE;
    return <ArtworkDataUnavailable message={message} />;
  }
}
