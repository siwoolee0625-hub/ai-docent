// Frozen Wanted demo behavior
import { ExhibitionCard } from "@/components/demo/ui/ExhibitionCard";
import type { Exhibition } from "@/lib/exhibition";
import type { ExhibitionRecommendation } from "@/lib/exhibition-recommendations";

type ExhibitionSectionProps = {
  items: ExhibitionRecommendation[] | Exhibition[];
  empty: string;
};

export function ExhibitionSection({ items, empty }: ExhibitionSectionProps) {
  if (items.length === 0) {
    return (
      <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
        {empty}
      </p>
    );
  }

  return (
    <ul className="mt-3.5 space-y-2.5">
      {items.map((item) => {
        const exhibition = "exhibition" in item ? item.exhibition : item;
        const reason =
          "personalized" in item && item.personalized ? item.reason : null;
        return (
          <li key={exhibition.id}>
            <ExhibitionCard exhibition={exhibition} reason={reason} />
          </li>
        );
      })}
    </ul>
  );
}
