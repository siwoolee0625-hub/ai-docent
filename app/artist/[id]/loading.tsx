import { HomeArtworkGridSkeleton } from "@/components/HomeFeedSkeletons";

export default function ArtistLoading() {
  return (
    <article className="px-5 pb-8 pt-2">
      <p className="py-1.5 text-xs tracking-wide text-muted-foreground">뒤로</p>
      <div className="mt-1.5 h-6 w-2/3 animate-pulse bg-stone-200/45" />
      <div className="mt-2.5 h-3 w-1/3 animate-pulse bg-stone-200/35" />
      <div className="mt-3 h-3 w-1/2 animate-pulse bg-stone-200/30" />
      <div className="mt-8 border-t border-border/80 pt-6" aria-hidden>
        <div className="h-5 w-16 animate-pulse bg-stone-200/40" />
        <HomeArtworkGridSkeleton count={4} />
      </div>
    </article>
  );
}
