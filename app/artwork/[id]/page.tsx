import { ArtworkDataUnavailable } from "@/components/ArtworkDataUnavailable";
import {
  ArtworkArtistPanel,
  ArtworkDetailView,
  ArtworkRelatedSections,
  type DetailTab,
} from "@/components/ArtworkDetailView";
import { ArtworkPublicNotesSection } from "@/components/ArtworkPublicNotesSection";
import { ArtworkReflectionSection } from "@/components/ArtworkReflectionSection";
import { ArtworkVisitAction } from "@/components/ArtworkVisitAction";
import {
  ArtworkArtistPanel as DemoArtworkArtistPanel,
  ArtworkDetailView as DemoArtworkDetailView,
  ArtworkRelatedRail as DemoArtworkRelatedRail,
} from "@/components/demo/DemoArtworkDetailView";
import ArtworkLoading from "@/app/artwork/[id]/loading";
import {
  HomeArtworkGridSkeleton,
  HomeArtworkRailSkeleton,
  PanelLineSkeleton,
} from "@/components/HomeFeedSkeletons";
import { listArtworkPublicNotes } from "@/lib/artwork-public-notes.server";
import { getArtworkReflection } from "@/lib/artwork-reflections.server";
import { createClient } from "@/lib/supabase/server";
import {
  artworkMuseumName,
  isArtworkUuid,
  mergeArtworkSources,
  type Artwork,
  type ArtworkSourceRef,
} from "@/lib/artwork";
import {
  artistDetailHref,
  pickRelatedArtworkSections,
  pickRelatedArtworks,
  pickSameArtistArtworks,
} from "@/lib/artwork-related";
import { recommendationArtworkCandidates } from "@/lib/artwork-discovery";
import { getExploreIndexedCatalog } from "@/lib/explore-data";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { parseVisitId } from "@/lib/visit-context";
import { timeServerLoad } from "@/lib/perf";
import {
  ARTWORKS_UNAVAILABLE_MESSAGE,
  ArtworkStoreError,
  getPublicArtistProfileForArtwork,
  getPublicArtworkById,
  getPublicArtworkSources,
  listArtworksBySameArtist,
  listRelatedArtworkCandidates,
} from "@/lib/supabase-artworks";
import {
  artworkSharePayload,
  artworkSharePreview,
} from "@/lib/share";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type ArtworkPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string | string[]; visit?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: ArtworkPageProps): Promise<Metadata> {
  const { id } = await params;

  if (!isArtworkUuid(id)) {
    return { title: "작품을 찾을 수 없습니다" };
  }

  try {
    const artwork = await getPublicArtworkById(id);
    if (!artwork) {
      return { title: "작품을 찾을 수 없습니다" };
    }

    const preview = artworkSharePreview(artwork);
    return {
      title: preview.title,
      description: preview.description,
      alternates: { canonical: preview.canonicalUrl },
      openGraph: {
        url: preview.canonicalUrl,
        type: "website",
        images: preview.imageUrl
          ? [{ url: preview.imageUrl, alt: preview.title }]
          : undefined,
      },
      twitter: preview.imageUrl
        ? { card: "summary_large_image", images: [preview.imageUrl] }
        : { card: "summary" },
    };
  } catch {
    return { title: "작품 자료를 불러올 수 없습니다" };
  }
}

export default function ArtworkPage({ params, searchParams }: ArtworkPageProps) {
  return (
    <Suspense fallback={<ArtworkLoading />}>
      <ArtworkFromSupabase params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ArtworkFromSupabase({
  params,
  searchParams,
}: ArtworkPageProps) {
  const { id } = await params;
  const search = await searchParams;
  const initialTab = parseDetailTab(search.tab);
  const visitIdFromQuery = parseVisitId(search.visit);
  const isDemo = await isDemoModeServer();

  if (!isArtworkUuid(id)) {
    notFound();
  }

  try {
    const [artwork, sourceRows] = await Promise.all([
      getPublicArtworkById(id),
      loadArtworkSourcesById(id),
    ]);
    if (!artwork) {
      notFound();
    }

    const sources = mergeArtworkSources(
      artwork,
      { source_name: artworkMuseumName(artwork) },
      sourceRows,
    );

    const artistHref = isDemo
      ? null
      : artistDetailHref(artwork, await loadArtistProfile(artwork));

    const artistPanel = (
      <Suspense fallback={<ArtistPanelFallback />}>
        <ArtworkArtistSection
          artwork={artwork}
          isDemo={isDemo}
          artistHref={artistHref}
        />
      </Suspense>
    );
    const relatedWorks = (
      <Suspense
        fallback={
          isDemo ? <DemoRelatedWorksFallback /> : <RelatedWorksFallback />
        }
      >
        <ArtworkRelatedSection artwork={artwork} isDemo={isDemo} />
      </Suspense>
    );

    if (isDemo) {
      return (
        <DemoArtworkDetailView
          artwork={artwork}
          sources={sources}
          initialTab={initialTab}
          artistPanel={artistPanel}
          relatedWorks={relatedWorks}
        />
      );
    }

    return (
      <ArtworkDetailView
        artwork={artwork}
        sources={sources}
        initialTab={initialTab}
        artistPanel={artistPanel}
        relatedWorks={relatedWorks}
        artistHref={artistHref}
        share={artworkSharePayload(artwork)}
        visitAction={
          <ArtworkVisitAction
            artworkId={artwork.id}
            visitIdFromQuery={visitIdFromQuery}
          />
        }
        reflectionPanel={
          <Suspense fallback={<ReflectionPanelFallback />}>
            <ArtworkReflectionLoader artworkId={artwork.id} />
          </Suspense>
        }
        publicNotesPanel={
          <Suspense fallback={<ReflectionPanelFallback />}>
            <ArtworkPublicNotesLoader artworkId={artwork.id} />
          </Suspense>
        }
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

async function ArtworkArtistSection({
  artwork,
  isDemo,
  artistHref = null,
}: {
  artwork: Artwork;
  isDemo: boolean;
  artistHref?: string | null;
}) {
  const [artistProfile, sameArtistWorks] = await Promise.all([
    loadArtistProfile(artwork),
    loadSameArtistWorks(artwork),
  ]);

  if (isDemo) {
    return (
      <DemoArtworkArtistPanel
        artwork={artwork}
        artistProfile={artistProfile}
        sameArtistWorks={sameArtistWorks}
      />
    );
  }

  return (
    <ArtworkArtistPanel
      artwork={artwork}
      artistProfile={artistProfile}
      sameArtistWorks={sameArtistWorks}
      artistHref={artistHref}
    />
  );
}

async function ArtworkRelatedSection({
  artwork,
  isDemo,
}: {
  artwork: Artwork;
  isDemo: boolean;
}) {
  if (isDemo) {
    const relatedWorks = await timeServerLoad("artwork related works", async () => {
      const candidates = await listRelatedArtworkCandidates(artwork);
      return pickRelatedArtworks(artwork, candidates);
    });
    return <DemoArtworkRelatedRail artworks={relatedWorks} />;
  }

  const { sameArtistWorks, similarWorks } = await timeServerLoad(
    "artwork related works",
    async () => {
      const catalog = await getExploreIndexedCatalog();
      return pickRelatedArtworkSections(
        artwork,
        recommendationArtworkCandidates(
          catalog.items.map((item) => item.artwork),
        ),
      );
    },
  );

  return (
    <ArtworkRelatedSections
      sameArtistWorks={sameArtistWorks}
      similarWorks={similarWorks}
    />
  );
}

async function loadArtworkSourcesById(id: string): Promise<ArtworkSourceRef[]> {
  try {
    return await getPublicArtworkSources(id);
  } catch {
    return [];
  }
}

async function loadArtistProfile(artwork: Artwork) {
  try {
    return await getPublicArtistProfileForArtwork(artwork);
  } catch {
    return null;
  }
}

async function loadSameArtistWorks(artwork: Artwork): Promise<Artwork[]> {
  try {
    const candidates = await listArtworksBySameArtist(artwork, 8);
    return pickSameArtistArtworks(artwork, candidates);
  } catch {
    return [];
  }
}

function parseDetailTab(
  value: string | string[] | undefined,
): DetailTab | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "story" || raw === "artist" || raw === "chat") {
    return raw;
  }
  return undefined;
}

function ArtistPanelFallback() {
  return <PanelLineSkeleton />;
}

function RelatedWorksFallback() {
  return (
    <section className="mt-8 px-5" aria-hidden>
      <div className="h-5 w-36 animate-pulse bg-stone-200/45" />
      <HomeArtworkGridSkeleton count={4} />
    </section>
  );
}

function DemoRelatedWorksFallback() {
  return (
    <section className="mt-5 px-5" aria-hidden>
      <div className="h-5 w-36 animate-pulse bg-stone-200/45" />
      <HomeArtworkRailSkeleton />
    </section>
  );
}

async function ArtworkReflectionLoader({ artworkId }: { artworkId: string }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return null;
  }

  let reflection = null;
  try {
    reflection = await getArtworkReflection({ artworkId });
  } catch {
    reflection = null;
  }

  return (
    <ArtworkReflectionSection
      artworkId={artworkId}
      initialReflection={reflection}
    />
  );
}

async function ArtworkPublicNotesLoader({ artworkId }: { artworkId: string }) {
  let state = null;
  try {
    state = await listArtworkPublicNotes(artworkId);
  } catch {
    return null;
  }
  if (!state) {
    return null;
  }

  return (
    <ArtworkPublicNotesSection
      artworkId={artworkId}
      initialNotes={state.notes}
      initialNickname={state.nickname}
    />
  );
}

function ReflectionPanelFallback() {
  return (
    <section className="mt-5 border-t border-border/80 pt-4" aria-hidden>
      <div className="h-5 w-20 animate-pulse bg-stone-200/45" />
      <div className="mt-3 h-4 w-full max-w-[16rem] animate-pulse bg-stone-200/35" />
    </section>
  );
}
