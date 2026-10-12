import { VisitsHistoryView } from "@/components/VisitsHistoryView";
import { loadVisitHistory } from "@/lib/exhibition-visits.server";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "나의 관람 기록",
};

export default function VisitsPage() {
  return (
    <Suspense fallback={<VisitsFallback />}>
      <VisitsFromSupabase />
    </Suspense>
  );
}

async function VisitsFromSupabase() {
  await io();

  if (await isDemoModeServer()) {
    redirect("/home");
  }

  const items = await loadVisitHistory();
  return (
    <VisitsHistoryView
      items={items ?? []}
      loadFailed={items === null}
    />
  );
}

function VisitsFallback() {
  return (
    <div className="page-screen">
      <p className="text-[10px] tracking-[0.28em] text-muted-foreground">
        보관함
      </p>
      <h1 className="mt-1.5 type-page-title break-keep">
        나의 관람 기록
      </h1>
      <div className="mt-6 space-y-3" aria-hidden>
        <div className="h-[4.5rem] animate-pulse bg-stone-200/35" />
        <div className="h-[4.5rem] animate-pulse bg-stone-200/25" />
      </div>
    </div>
  );
}
