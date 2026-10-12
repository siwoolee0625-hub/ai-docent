import { ArtworkCardSkeleton } from "@/components/HomeFeedSkeletons";
import { PageHeader } from "@/components/PageHeader";

export default function CollectionsLoading() {
  return (
    <div className="page-screen">
      <PageHeader sans eyebrow="보관함" title="모아둔 작품" />
      <div className="mt-4" aria-hidden>
        <div className="h-5 w-24 animate-pulse bg-stone-200/40" />
        <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-5">
          <ArtworkCardSkeleton />
          <ArtworkCardSkeleton />
        </div>
        <div className="mt-6 h-5 w-20 animate-pulse bg-stone-200/40" />
        <div className="mt-3.5 space-y-2.5">
          <div className="museum-card min-h-[4.75rem] animate-pulse bg-stone-200/35" />
          <div className="museum-card min-h-[4.75rem] animate-pulse bg-stone-200/30" />
        </div>
      </div>
    </div>
  );
}
