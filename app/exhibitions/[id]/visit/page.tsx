import { ExhibitionVisitUnavailable, ExhibitionVisitView } from "@/components/ExhibitionVisitView";
import { EXHIBITION_VISIT_LOAD_ERROR } from "@/lib/exhibition-visits";
import { loadActiveVisitForExhibition, loadVisitDetail } from "@/lib/exhibition-visits.server";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { isExhibitionUuid } from "@/lib/exhibition";
import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

type VisitPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: "관람 중" };
}

export default function ExhibitionVisitPage({ params }: VisitPageProps) {
  return (
    <Suspense fallback={<VisitFallback />}>
      <ExhibitionVisitFromSupabase params={params} />
    </Suspense>
  );
}

async function ExhibitionVisitFromSupabase({ params }: VisitPageProps) {
  await io();
  const { id } = await params;

  if (!isExhibitionUuid(id)) {
    notFound();
  }

  if (await isDemoModeServer()) {
    redirect(`/exhibitions/${id}`);
  }

  try {
    const visit = await loadActiveVisitForExhibition(id);
    if (!visit) {
      redirect(`/exhibitions/${id}`);
    }

    const detail = await loadVisitDetail(visit.id);
    if (!detail) {
      return (
        <ExhibitionVisitUnavailable
          backHref={`/exhibitions/${id}`}
          message={EXHIBITION_VISIT_LOAD_ERROR}
        />
      );
    }

    return (
      <ExhibitionVisitView
        detail={detail}
        backHref={`/exhibitions/${id}`}
      />
    );
  } catch {
    return (
      <ExhibitionVisitUnavailable
        backHref={`/exhibitions/${id}`}
        message={EXHIBITION_VISIT_LOAD_ERROR}
      />
    );
  }
}

function VisitFallback() {
  return (
    <div className="page-screen">
      <p className="py-1.5 text-xs tracking-wide text-muted-foreground">뒤로</p>
      <div className="mt-1.5 h-6 w-2/3 animate-pulse bg-stone-200/45" />
      <div className="mt-2.5 h-3 w-1/2 animate-pulse bg-stone-200/35" />
      <div className="mt-5 h-11 w-full animate-pulse bg-stone-200/30" />
    </div>
  );
}
