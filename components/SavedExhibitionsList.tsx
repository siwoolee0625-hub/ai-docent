"use client";

import { ExhibitionSection } from "@/components/ExhibitionSection";
import { useExhibitionsCatalog } from "@/components/ExhibitionsView";
import type { ExhibitionCardModel } from "@/lib/exhibition";
import { savedExhibitionStatusLabel } from "@/lib/exhibition-alerts";
import { exhibitionsInSavedOrder } from "@/lib/exhibition-saves";
import { koreaTodayIso } from "@/lib/exhibitions";
import { useSavedExhibitions } from "@/lib/use-saved-exhibitions";
import { useMemo } from "react";

export function SavedExhibitionsCatalogList({
  extraItems,
  savedExhibitionIds,
  today,
}: {
  extraItems: ExhibitionCardModel[];
  savedExhibitionIds: string[];
  today: string;
}) {
  const catalog = useExhibitionsCatalog();
  const items = useMemo(
    () => [...catalog.current, ...catalog.upcoming, ...extraItems],
    [catalog.current, catalog.upcoming, extraItems],
  );

  return (
    <SavedExhibitionsList
      items={items}
      savedExhibitionIds={savedExhibitionIds}
      today={today}
    />
  );
}

type SavedExhibitionsListProps = {
  items: ExhibitionCardModel[];
  savedExhibitionIds?: string[];
  today?: string;
};

export function SavedExhibitionsList({
  items,
  savedExhibitionIds = [],
  today,
}: SavedExhibitionsListProps) {
  const { ids, ready } = useSavedExhibitions();
  const savedIds = ready ? ids : savedExhibitionIds;
  const alertToday = today ?? koreaTodayIso();
  const visible = useMemo(
    () => exhibitionsInSavedOrder(items, savedIds),
    [items, savedIds],
  );

  if (visible.length === 0) {
    return (
      <div className="mt-3.5">
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          저장한 전시가 없어요
        </p>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          관심 있는 전시를 저장해두면 여기에서 다시 볼 수 있어요.
        </p>
      </div>
    );
  }

  return (
    <ExhibitionSection
      items={visible}
      empty="저장한 전시가 없어요"
      statusFor={(exhibition) =>
        savedExhibitionStatusLabel(exhibition, alertToday)
      }
    />
  );
}
