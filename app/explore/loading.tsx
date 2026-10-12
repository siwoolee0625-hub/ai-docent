import { ArtworkCardSkeleton } from "@/components/HomeFeedSkeletons";
import { PageHeader } from "@/components/PageHeader";

export default function ExploreLoading() {
  return (
    <div className="page-screen">
      <PageHeader sans title="작품 탐색" />
      <div className="mt-4 h-11 border-b border-border" />
      <section className="mt-4" aria-busy="true" aria-label="작품 목록">
        <p className="text-[13px] text-muted-foreground">작품</p>
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-5">
          {Array.from({ length: 4 }, (_, index) => (
            <ArtworkCardSkeleton key={index} />
          ))}
        </div>
      </section>
    </div>
  );
}
