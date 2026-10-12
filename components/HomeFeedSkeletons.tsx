import { cn } from "@/lib/utils";
import Link from "next/link";
import type { ReactNode } from "react";

export function HomeSectionHeading({
  title,
  href,
  linkLabel = "더보기",
  sans = false,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  /** Normal app headings. Omitted calls keep the serif heading used by the frozen demo. */
  sans?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2
        className={cn(
          "break-keep",
          sans ? "type-section-title" : "font-serif text-[1.1rem] leading-snug tracking-tight",
        )}
      >
        {title}
      </h2>
      {href ? (
        <Link
          href={href}
          className="shrink-0 text-[11px] tracking-wide text-muted-foreground hover:text-foreground"
        >
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function ArtworkCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse", className)}>
      <div className="aspect-[3/4] bg-[hsl(36_22%_92%)]" />
      <div className="mt-2.5 h-3 w-3/4 rounded-sm bg-stone-200/50" />
      <div className="mt-2 h-2 w-1/2 rounded-sm bg-stone-200/40" />
    </div>
  );
}

export function HomeArtworkGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5">
      {Array.from({ length: count }, (_, index) => (
        <ArtworkCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function HomeArtworkRailSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="mt-3.5 flex gap-3 overflow-hidden pb-1">
      {Array.from({ length: count }, (_, index) => (
        <ArtworkCardSkeleton key={index} className="w-[136px] shrink-0" />
      ))}
    </div>
  );
}

export function HomeRecentlyViewedSkeleton() {
  return (
    <section className="px-5" aria-hidden>
      <HomeSectionHeading sans title="최근 본 작품" />
      <HomeArtworkRailSkeleton />
    </section>
  );
}

export function HomeSpotlightSkeleton({
  editorial = false,
}: {
  editorial?: boolean;
}) {
  if (!editorial) {
    return (
      <section className="px-5" aria-hidden>
        <div className="museum-card flex h-[220px] animate-pulse overflow-hidden">
          <div className="h-full w-[48%] min-w-[9.25rem] max-w-[12rem] shrink-0 self-stretch bg-[hsl(36_22%_92%)]" />
          <div className="flex flex-1 flex-col justify-between px-3.5 py-3">
            <div>
              <div className="h-2 w-10 bg-stone-200/50" />
              <div className="mt-3 h-4 w-3/4 bg-stone-200/45" />
              <div className="mt-2 h-2 w-1/2 bg-stone-200/35" />
            </div>
            <div className="h-6 w-20 rounded-full bg-stone-200/40" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-hidden>
      <div className="aspect-[4/5] animate-pulse bg-[hsl(36_22%_92%)]" />
      <div className="px-5 pt-3">
        <div className="h-2 w-16 bg-stone-200/50" />
        <div className="mt-3 h-6 w-3/4 bg-stone-200/45" />
        <div className="mt-2 h-3 w-1/2 bg-stone-200/35" />
      </div>
    </section>
  );
}

export function HomeTastePicksSkeleton() {
  return (
    <section className="px-5" aria-hidden>
      <HomeSectionHeading sans title="취향으로 고른 작품" />
      <HomeArtworkGridSkeleton count={4} />
    </section>
  );
}

export function HomeRecommendationSkeleton() {
  return (
    <section className="px-5" aria-hidden>
      <HomeSectionHeading title="많이 알려진 작품" />
      <HomeArtworkRailSkeleton />
    </section>
  );
}

export function HomeArtworkRecommendationSkeleton() {
  return (
    <section className="px-5" aria-hidden>
      <HomeSectionHeading sans title="작품 추천" />
      <HomeArtworkRailSkeleton />
    </section>
  );
}

export function HomeExhibitionFeedSkeleton() {
  return (
    <section className="px-5" aria-hidden>
      <HomeSectionHeading title="지금 볼 수 있는 전시" href="/exhibitions" linkLabel="더보기 →" />
      <div className="mt-3.5 space-y-2.5">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="museum-card min-h-[5.25rem] animate-pulse bg-stone-200/35"
          />
        ))}
      </div>
    </section>
  );
}

export function HomeFeedInlineError({ children }: { children: ReactNode }) {
  return (
    <p
      className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground"
      role="alert"
    >
      {children}
    </p>
  );
}

export function PanelLineSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2" aria-hidden>
      {Array.from({ length: lines }, (_, index) => (
        <div
          key={index}
          className={`h-3 animate-pulse bg-stone-200/35 ${index === lines - 1 ? "w-4/5" : "w-full"}`}
        />
      ))}
    </div>
  );
}
