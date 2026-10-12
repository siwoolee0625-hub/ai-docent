import { ArtworkGrid } from "@/components/ArtworkGrid";
import { PageHeader } from "@/components/PageHeader";
import type { Artwork } from "@/lib/artwork";
import { ARTWORK_VIEWS_MAX } from "@/lib/artwork-views";
import { loadRecentViewedArtworks } from "@/lib/artwork-views.server";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "최근 본 작품",
};

export default function HistoryPage() {
  return (
    <Suspense fallback={<HistoryFallback />}>
      <HistoryFromSupabase />
    </Suspense>
  );
}

async function HistoryFromSupabase() {
  await io();
  const artworks =
    (await isDemoModeServer())
      ? []
      : await loadRecentViewedArtworks(ARTWORK_VIEWS_MAX);

  return <HistoryView artworks={artworks} />;
}

function HistoryView({ artworks }: { artworks: Artwork[] }) {
  return (
    <div className="page-screen">
      <header className="flex min-h-11 items-center py-1.5">
        <Link
          href="/home"
          className="app-back-control text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
      </header>
      <PageHeader sans title="최근 본 작품" />
      <div className="mt-5">
        {artworks.length === 0 ? (
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            아직 본 작품이 없어요
          </p>
        ) : (
          <ArtworkGrid artworks={artworks} />
        )}
      </div>
    </div>
  );
}

function HistoryFallback() {
  return (
    <div className="page-screen">
      <PageHeader sans title="최근 본 작품" />
      <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5" aria-hidden>
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="animate-pulse">
            <div className="aspect-[3/4] bg-[hsl(36_22%_92%)]" />
            <div className="mt-2.5 h-3 w-3/4 rounded-sm bg-stone-200/50" />
            <div className="mt-2 h-2 w-1/2 rounded-sm bg-stone-200/40" />
          </div>
        ))}
      </div>
    </div>
  );
}
