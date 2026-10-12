import { ExhibitionVisitUnavailable, ExhibitionVisitView } from "@/components/ExhibitionVisitView";
import { EXHIBITION_VISIT_LOAD_ERROR } from "@/lib/exhibition-visits";
import { loadVisitDetail } from "@/lib/exhibition-visits.server";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { isVisitUuid } from "@/lib/visit-context";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";

type VisitDetailPageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "관람 기록",
};

export default function VisitDetailPage({ params }: VisitDetailPageProps) {
  return (
    <Suspense fallback={<VisitDetailFallback />}>
      <VisitDetailFromSupabase params={params} />
    </Suspense>
  );
}

async function VisitDetailFromSupabase({ params }: VisitDetailPageProps) {
  await io();
  const { id } = await params;

  if (await isDemoModeServer()) {
    redirect("/home");
  }

  if (!isVisitUuid(id)) {
    return (
      <ExhibitionVisitUnavailable
        backHref="/visits"
        message={EXHIBITION_VISIT_LOAD_ERROR}
      />
    );
  }

  try {
    const detail = await loadVisitDetail(id);
    if (!detail) {
      return (
        <ExhibitionVisitUnavailable
          backHref="/visits"
          message={EXHIBITION_VISIT_LOAD_ERROR}
        />
      );
    }

    return (
      <ExhibitionVisitView
        detail={detail}
        backHref="/visits"
      />
    );
  } catch {
    return (
      <ExhibitionVisitUnavailable
        backHref="/visits"
        message={EXHIBITION_VISIT_LOAD_ERROR}
      />
    );
  }
}

function VisitDetailFallback() {
  return (
    <div className="page-screen">
      <p className="py-1.5 text-xs tracking-wide text-muted-foreground">뒤로</p>
      <div className="mt-1.5 h-6 w-2/3 animate-pulse bg-stone-200/45" />
      <div className="mt-2.5 h-3 w-1/2 animate-pulse bg-stone-200/35" />
    </div>
  );
}
