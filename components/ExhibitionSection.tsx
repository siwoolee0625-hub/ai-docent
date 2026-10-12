import { ExhibitionCard } from "@/components/ExhibitionCard";
import type { ExhibitionCardModel } from "@/lib/exhibition";
import type { ExhibitionCardRecommendation } from "@/lib/exhibitions-catalog";
import { cn } from "@/lib/utils";

type ExhibitionSectionProps = {
  items: ExhibitionCardRecommendation[] | ExhibitionCardModel[];
  empty: string;
  className?: string;
  statusFor?: (exhibition: ExhibitionCardModel) => string | null;
};

export function ExhibitionSection({
  items,
  empty,
  className,
  statusFor,
}: ExhibitionSectionProps) {
  if (items.length === 0) {
    return (
      <p
        className={cn(
          "mt-3.5 text-[13px] leading-relaxed text-muted-foreground",
          className,
        )}
      >
        {empty}
      </p>
    );
  }

  return (
    <ul className={cn("mt-3.5 space-y-2.5", className)}>
      {items.map((item) => {
        const exhibition = "exhibition" in item ? item.exhibition : item;
        const reason =
          "personalized" in item && item.personalized ? item.reason : null;
        return (
          <li key={exhibition.id}>
            <ExhibitionCard
              exhibition={exhibition}
              reason={reason}
              statusLabel={statusFor?.(exhibition) ?? null}
            />
          </li>
        );
      })}
    </ul>
  );
}
