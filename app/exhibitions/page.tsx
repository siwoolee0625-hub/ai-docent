import { ArtworkDataUnavailable } from "@/components/ArtworkDataUnavailable";
import { DemoExhibitionsView } from "@/components/demo/DemoExhibitionsView";
import { ExhibitionAlerts } from "@/components/ExhibitionAlerts";
import { ExhibitionPanelLoading } from "@/components/ExhibitionsCardSkeletons";
import { RecommendedExhibitionsList } from "@/components/ExhibitionsLists";
import { ExhibitionsView } from "@/components/ExhibitionsView";
import { SavedExhibitionsCatalogList } from "@/components/SavedExhibitionsList";
import ExhibitionsLoading from "@/app/exhibitions/loading";
import {
  loadPersonalizedExhibitions,
  loadSavedExhibitionExtras,
} from "@/lib/exhibitions-page-data";
import { getRequestUser } from "@/lib/supabase/server";
import {
  loadPublicExhibitionsCatalog,
  type ExhibitionCardRecommendation,
} from "@/lib/exhibitions-catalog";
import { koreaTodayIso, parseExhibitionsTab } from "@/lib/exhibitions";
import {
  EXHIBITIONS_UNAVAILABLE_MESSAGE,
  ExhibitionStoreError,
  listPublicExhibitions,
} from "@/lib/supabase-exhibitions";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import type { Metadata } from "next";
import { io } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "전시",
  description: "국내에서 지금 열리거나 곧 시작하는 전시를 살펴보세요.",
};

type ExhibitionsPageProps = {
  searchParams: Promise<{ tab?: string | string[] }>;
};

export default function ExhibitionsPage({ searchParams }: ExhibitionsPageProps) {
  return (
    <Suspense fallback={<ExhibitionsLoading />}>
      <ExhibitionsFromSupabase searchParams={searchParams} />
    </Suspense>
  );
}

async function ExhibitionsFromSupabase({
  searchParams,
}: ExhibitionsPageProps) {
  const tab = parseExhibitionsTab((await searchParams).tab);

  try {
    await io();
    if (await isDemoModeServer()) {
      const exhibitions = await listPublicExhibitions();
      return <DemoExhibitionsView exhibitions={exhibitions} favorites={[]} />;
    }
  } catch (error) {
    unstable_rethrow(error);
    return <ExhibitionsUnavailable error={error} />;
  }

  let catalog;
  try {
    catalog = await loadPublicExhibitionsCatalog();
  } catch (error) {
    unstable_rethrow(error);
    return <ExhibitionsUnavailable error={error} />;
  }

  return (
    <ExhibitionsView
      initialTab={tab}
      current={catalog.current}
      upcoming={catalog.upcoming}
      today={catalog.today}
      alerts={
        <Suspense fallback={null}>
          <SavedExhibitionAlertsPanel />
        </Suspense>
      }
      recommended={
        <Suspense fallback={<ExhibitionPanelLoading />}>
          <PersonalizedRecommendedExhibitions
            fallbackItems={catalog.recommended}
            fallbackNote={catalog.recommendedNote}
          />
        </Suspense>
      }
      saved={
        <Suspense fallback={<ExhibitionPanelLoading />}>
          <SavedExhibitionsPanel />
        </Suspense>
      }
    />
  );
}

async function PersonalizedRecommendedExhibitions({
  fallbackItems,
  fallbackNote,
}: {
  fallbackItems: ExhibitionCardRecommendation[];
  fallbackNote: string | null;
}) {
  try {
    await io();
    const user = await getRequestUser();
    if (!user) {
      return (
        <RecommendedExhibitionsList items={fallbackItems} note={fallbackNote} />
      );
    }
    const data = await loadPersonalizedExhibitions();
    return (
      <RecommendedExhibitionsList
        items={data.recommended}
        note={data.recommendedNote}
      />
    );
  } catch (error) {
    unstable_rethrow(error);
    console.error("Exhibition personalization failed:", error);
    return (
      <RecommendedExhibitionsList items={fallbackItems} note={fallbackNote} />
    );
  }
}

async function SavedExhibitionsPanel() {
  try {
    await io();
    const extras = await loadSavedExhibitionExtras();
    return (
      <SavedExhibitionsCatalogList
        extraItems={extras.extraSavedExhibitions}
        savedExhibitionIds={extras.savedExhibitionIds}
        today={extras.today}
      />
    );
  } catch (error) {
    unstable_rethrow(error);
    console.error("Saved exhibitions panel failed:", error);
    return (
      <SavedExhibitionsCatalogList
        extraItems={[]}
        savedExhibitionIds={[]}
        today={koreaTodayIso()}
      />
    );
  }
}

async function SavedExhibitionAlertsPanel() {
  try {
    await io();
    const user = await getRequestUser();
    if (!user) {
      return null;
    }
    const extras = await loadSavedExhibitionExtras();
    return <ExhibitionAlerts alerts={extras.alerts} />;
  } catch (error) {
    unstable_rethrow(error);
    console.error("Exhibition alerts failed:", error);
    return null;
  }
}

function ExhibitionsUnavailable({ error }: { error: unknown }) {
  const message =
    error instanceof ExhibitionStoreError
      ? error.message
      : EXHIBITIONS_UNAVAILABLE_MESSAGE;
  return (
    <ArtworkDataUnavailable title="전시 자료를 불러올 수 없어요" message={message} />
  );
}
