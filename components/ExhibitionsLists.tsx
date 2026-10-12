import { ExhibitionSection } from "@/components/ExhibitionSection";
import type { ExhibitionCardModel } from "@/lib/exhibition";
import type { ExhibitionCardRecommendation } from "@/lib/exhibitions-catalog";

export function RecommendedExhibitionsList({
  items,
  note,
}: {
  items: ExhibitionCardRecommendation[];
  note?: string | null;
}) {
  return (
    <div>
      {note ? (
        <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
          {note}
        </p>
      ) : null}
      <ExhibitionSection
        items={items}
        empty="지금은 추천할 전시 자료가 없어요."
        className={note ? "mt-2.5" : undefined}
      />
    </div>
  );
}

export function CurrentExhibitionsList({ items }: { items: ExhibitionCardModel[] }) {
  return (
    <ExhibitionSection
      items={items}
      empty="지금은 진행 중인 전시 자료가 없어요."
    />
  );
}

export function UpcomingExhibitionsList({ items }: { items: ExhibitionCardModel[] }) {
  return (
    <ExhibitionSection
      items={items}
      empty="곧 시작하는 전시 자료가 아직 없어요."
    />
  );
}
