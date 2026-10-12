"use client";

import { ArtworkFillList } from "@/components/ArtworkFillList";
import type { ArtworkFillItem } from "@/lib/artwork-fill-items";
import { HomeSectionHeading } from "@/components/HomeFeedSkeletons";
import {
  PERSONALIZED_HOME_FALLBACK_COPY,
  PERSONALIZED_HOME_RECOMMENDATION_LIMIT,
} from "@/lib/personalized-home";

export function HomeArtworkRecommendationList({
  items,
  href,
  showEmptyHint = false,
}: {
  items: ArtworkFillItem[];
  href: string;
  showEmptyHint?: boolean;
}) {
  if (items.length === 0) {
    if (!showEmptyHint) {
      return null;
    }
    return (
      <section className="px-5">
        <HomeSectionHeading sans title="작품 추천" href={href} linkLabel="더보기" />
        <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
          {PERSONALIZED_HOME_FALLBACK_COPY}
        </p>
      </section>
    );
  }

  return (
    <ArtworkFillList
      items={items}
      limit={PERSONALIZED_HOME_RECOMMENDATION_LIMIT}
      variant="compact"
      showSave
      prefetch
      priorityCount={2}
      homeRecommendation
      heading={
        <HomeSectionHeading sans title="작품 추천" href={href} linkLabel="더보기" />
      }
      sectionClassName="min-w-0 px-5"
      listClassName="mt-3.5 flex min-w-0 gap-3 overflow-x-auto pb-1 [scrollbar-width:none]"
    />
  );
}
