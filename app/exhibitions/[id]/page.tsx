import { ArtworkDataUnavailable } from "@/components/ArtworkDataUnavailable";
import ExhibitionDetailLoading from "@/app/exhibitions/[id]/loading";
import {
  ExhibitionArtistsPanel,
  ExhibitionDetailView,
  ExhibitionWorksPanel,
} from "@/components/ExhibitionDetailView";
import { ExhibitionVisitLaunch } from "@/components/ExhibitionVisitLaunch";
import {
  DemoExhibitionArtistsPanel,
  DemoExhibitionDetailView,
  DemoExhibitionWorksPanel,
} from "@/components/demo/frozen-screens";
import { PanelLineSkeleton } from "@/components/HomeFeedSkeletons";
import {
  isExhibitionUuid,
  type Exhibition,
} from "@/lib/exhibition";
import {
  recommendExhibitions,
} from "@/lib/exhibition-recommendations";
import { exhibitionsInSavedOrder } from "@/lib/exhibition-saves";
import { loadSavedExhibitionIds } from "@/lib/exhibition-saves.server";
import { loadActiveVisitForExhibition } from "@/lib/exhibition-visits.server";
import {
  EXHIBITIONS_UNAVAILABLE_MESSAGE,
  ExhibitionStoreError,
  getPublicExhibitionBase,
  getPublicExhibitionRelations,
  listPublicExhibitions,
} from "@/lib/supabase-exhibitions";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { createClient } from "@/lib/supabase/server";
import { getFavorites, UserLibraryError } from "@/lib/user-library";
import {
  exhibitionSharePayload,
  exhibitionSharePreview,
} from "@/lib/share";
import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type ExhibitionPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: ExhibitionPageProps): Promise<Metadata> {
  const { id } = await params;
  if (!isExhibitionUuid(id)) {
    return { title: "전시를 찾을 수 없습니다" };
  }

  try {
    const exhibition = await getPublicExhibitionBase(id);
    if (!exhibition) {
      return { title: "전시를 찾을 수 없습니다" };
    }
    const preview = exhibitionSharePreview(exhibition);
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
    return { title: "전시 자료를 불러올 수 없습니다" };
  }
}

export default function ExhibitionDetailPage({ params }: ExhibitionPageProps) {
  return (
    <Suspense fallback={<ExhibitionDetailLoading />}>
      <ExhibitionFromSupabase params={params} />
    </Suspense>
  );
}

async function ExhibitionFromSupabase({ params }: ExhibitionPageProps) {
  const { id } = await params;
  if (!isExhibitionUuid(id)) {
    notFound();
  }

  const isDemo = await isDemoModeServer();

  try {
    const exhibition = await getPublicExhibitionBase(id);
    if (!exhibition) {
      notFound();
    }

    if (isDemo) {
      return (
        <DemoExhibitionDetailView
          exhibition={exhibition}
          reason={
            <Suspense fallback={null}>
              <ExhibitionReason exhibition={exhibition} />
            </Suspense>
          }
          artistsPanel={
            <Suspense fallback={<PanelLineSkeleton />}>
              <ExhibitionArtistsSection
                exhibitionId={id}
                exhibitionTitle={exhibition.title}
                isDemo={isDemo}
              />
            </Suspense>
          }
          worksPanel={
            <Suspense fallback={<PanelLineSkeleton lines={4} />}>
              <ExhibitionWorksSection exhibitionId={id} isDemo={isDemo} />
            </Suspense>
          }
        />
      );
    }

    return (
      <ExhibitionDetailView
        exhibition={exhibition}
        share={exhibitionSharePayload(exhibition)}
        reason={
          <Suspense fallback={null}>
            <ExhibitionReason exhibition={exhibition} />
          </Suspense>
        }
        visitAction={
          <Suspense fallback={null}>
            <ExhibitionVisitLaunchLoader exhibitionId={id} />
          </Suspense>
        }
        artistsPanel={
          <Suspense fallback={<PanelLineSkeleton />}>
            <ExhibitionArtistsSection
              exhibitionId={id}
              exhibitionTitle={exhibition.title}
              isDemo={false}
            />
          </Suspense>
        }
        worksPanel={
          <Suspense fallback={<PanelLineSkeleton lines={4} />}>
            <ExhibitionWorksSection exhibitionId={id} isDemo={false} />
          </Suspense>
        }
      />
    );
  } catch (error) {
    const message =
      error instanceof ExhibitionStoreError
        ? error.message
        : EXHIBITIONS_UNAVAILABLE_MESSAGE;
    return <ArtworkDataUnavailable title="전시 자료를 불러올 수 없어요" message={message} />;
  }
}

async function ExhibitionArtistsSection({
  exhibitionId,
  exhibitionTitle,
  isDemo,
}: {
  exhibitionId: string;
  exhibitionTitle: string;
  isDemo: boolean;
}) {
  const relations = await getPublicExhibitionRelations(exhibitionId);
  if (isDemo) {
    return <DemoExhibitionArtistsPanel artists={relations.artists} />;
  }
  return (
    <ExhibitionArtistsPanel
      artists={relations.artists}
      exhibitionTitle={exhibitionTitle}
    />
  );
}

async function ExhibitionWorksSection({
  exhibitionId,
  isDemo,
}: {
  exhibitionId: string;
  isDemo: boolean;
}) {
  const relations = await getPublicExhibitionRelations(exhibitionId);
  const majorWorkArtists = relations.artists.filter(
    (artist) => artist.majorWorks.length > 0,
  );
  const Panel = isDemo ? DemoExhibitionWorksPanel : ExhibitionWorksPanel;
  return (
    <Panel
      majorWorkArtists={majorWorkArtists}
      exhibitionWorks={relations.exhibitionWorks}
    />
  );
}

async function ExhibitionReason({
  exhibition,
}: {
  exhibition: Exhibition;
}) {
  const reason = await loadRecommendationReason(exhibition);
  if (!reason) {
    return null;
  }
  return (
    <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/80">
      {reason}
    </p>
  );
}

async function loadRecommendationReason(
  exhibition: Exhibition,
): Promise<string | null> {
  try {
    await io();
    if (await isDemoModeServer()) {
      return null;
    }
    const supabase = await createClient();
    const [favorites, savedExhibitionIds] = await Promise.all([
      getFavorites(supabase),
      loadSavedExhibitionIds(),
    ]);
    const catalog = await listPublicExhibitions();
    const candidate =
      catalog.find((item) => item.id === exhibition.id) ?? exhibition;
    const savedExhibitions = exhibitionsInSavedOrder(
      catalog,
      savedExhibitionIds,
    );
    const recommended = recommendExhibitions(favorites, [candidate], {
      limit: 1,
      savedExhibitions,
      excludeSaved: false,
    });
    const match = recommended[0];
    return match?.personalized ? match.reason : null;
  } catch (error) {
    if (error instanceof UserLibraryError && error.code === "unauthenticated") {
      return null;
    }
    return null;
  }
}

async function ExhibitionVisitLaunchLoader({
  exhibitionId,
}: {
  exhibitionId: string;
}) {
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const activeVisit = await loadActiveVisitForExhibition(exhibitionId);
  return (
    <ExhibitionVisitLaunch
      exhibitionId={exhibitionId}
      activeVisitId={activeVisit?.id ?? null}
      signedIn={Boolean(user)}
    />
  );
}
