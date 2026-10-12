"use client";

import {
  ExploreFilterSheet,
  type ExploreFilterOption,
} from "@/components/ExploreFilterSheet";
import { exploreMovementFilterLabels } from "@/data/movement-normalization";
import {
  PERIOD_FILTER_ALL,
  PERIOD_FILTER_OPTIONS,
} from "@/lib/artwork-period-filter";
import { KOREAN_PERIOD_FILTER_OPTIONS } from "@/lib/korean-explore-period";
import { museumDisplayName } from "@/lib/museum-labels";
import {
  EXPLORE_LOCATION_SCOPES,
  EXPLORE_MUSEUM_ALL,
  type ExploreLocationScope,
} from "@/lib/museum-region";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";

type OpenSheet = "museum" | "movement" | "period" | null;

type ExploreBrowseFiltersProps = {
  location: ExploreLocationScope;
  museum: string;
  movement: string;
  period: string;
  koreaMuseums: string[];
  overseasMuseums: string[];
  movements: string[];
  koreaPeriods?: readonly string[];
  overseasPeriods?: readonly string[];
  onLocationChange: (location: ExploreLocationScope) => void;
  onMuseumChange: (museum: string) => void;
  onMovementChange: (movement: string) => void;
  onPeriodChange: (period: string) => void;
  alwaysShow?: boolean;
};

export function ExploreBrowseFilters({
  location,
  museum,
  movement,
  period,
  koreaMuseums,
  overseasMuseums,
  movements,
  koreaPeriods,
  overseasPeriods,
  onLocationChange,
  onMuseumChange,
  onMovementChange,
  onPeriodChange,
  alwaysShow = false,
}: ExploreBrowseFiltersProps) {
  const [openSheet, setOpenSheet] = useState<OpenSheet>(null);

  const closeSheet = () => setOpenSheet(null);

  const styleMovements = useMemo(
    () => exploreMovementFilterLabels(movements),
    [movements],
  );

  const museumNames = useMemo(
    () => (location === "해외" ? overseasMuseums : koreaMuseums),
    [koreaMuseums, location, overseasMuseums],
  );
  const showMuseumFilter =
    alwaysShow || koreaMuseums.length > 0 || overseasMuseums.length > 0;
  const museumSelected = museum !== EXPLORE_MUSEUM_ALL;
  const museumDisplay = museumSelected
    ? (museumDisplayName(museum) ?? museum)
    : null;

  const museumOptions = useMemo<ExploreFilterOption[]>(() => {
    const allLabel =
      location === "국내" ? "전체 국내 소장처" : "전체 해외 소장처";

    return [
      { value: EXPLORE_MUSEUM_ALL, label: allLabel },
      ...museumNames.map((name) => ({
        value: name,
        label: museumDisplayName(name) ?? name,
      })),
    ];
  }, [location, museumNames]);

  const movementOptions = useMemo<ExploreFilterOption[]>(
    () => [
      { value: EXPLORE_MUSEUM_ALL, label: "전체" },
      ...styleMovements.map((item) => ({ value: item, label: item })),
    ],
    [styleMovements],
  );

  const periodOptions = useMemo<ExploreFilterOption[]>(() => {
    const options =
      location === "국내"
        ? (koreaPeriods ?? KOREAN_PERIOD_FILTER_OPTIONS)
        : (overseasPeriods ?? PERIOD_FILTER_OPTIONS);
    return options.map((item) => ({
      value: item,
      label: item,
    }));
  }, [koreaPeriods, location, overseasPeriods]);

  return (
    <div className="mt-2.5">
      {showMuseumFilter ? (
        <section aria-label="소장처">
          <p className="text-[11px] tracking-[0.14em] text-muted-foreground">
            소장처
          </p>
          {museumSelected ? (
            <div className="mt-1 flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onMuseumChange(EXPLORE_MUSEUM_ALL)}
                className="min-h-8 shrink-0 rounded-full border border-foreground px-3 text-[12px] text-foreground"
                aria-label={`${location} 소장처로 돌아가기`}
              >
                {location}
              </button>
              <FilterSelectRow
                value={museumDisplay ?? museum}
                selected
                actionLabel="변경"
                ariaLabel={`${museumDisplay ?? museum} 변경`}
                expanded={openSheet === "museum"}
                onOpen={() => setOpenSheet("museum")}
              />
            </div>
          ) : (
            <>
              <div className="mt-2 flex flex-wrap gap-2">
                {EXPLORE_LOCATION_SCOPES.map((scope) => (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => {
                      onLocationChange(scope);
                      closeSheet();
                    }}
                    className={cn(
                      "min-h-8 rounded-full px-3 text-[12px]",
                      location === scope
                        ? "border border-foreground text-foreground"
                        : "border border-transparent bg-[hsl(var(--secondary))] text-foreground/80",
                    )}
                  >
                    {scope}
                  </button>
                ))}
              </div>
              <FilterSelectRow
                value="미술관 선택"
                selected={false}
                ariaLabel={
                  location === "국내" ? "국내 미술관 선택" : "해외 미술관 선택"
                }
                expanded={openSheet === "museum"}
                onOpen={() => setOpenSheet("museum")}
              />
            </>
          )}
        </section>
      ) : null}

      {alwaysShow || styleMovements.length > 0 ? (
        <section className="mt-1.5" aria-label="사조">
          <p className="text-[11px] tracking-[0.14em] text-muted-foreground">
            사조
          </p>
          <FilterSelectRow
            value={movement}
            selected={movement !== EXPLORE_MUSEUM_ALL}
            actionLabel={movement === EXPLORE_MUSEUM_ALL ? "선택하기" : "변경"}
            ariaLabel={
              movement === EXPLORE_MUSEUM_ALL
                ? "사조 선택하기"
                : `${movement} 변경`
            }
            expanded={openSheet === "movement"}
            onOpen={() => setOpenSheet("movement")}
          />
        </section>
      ) : null}

      <section className="mt-1.5" aria-label="시기">
        <p className="text-[11px] tracking-[0.14em] text-muted-foreground">
          시기
        </p>
        <FilterSelectRow
          value={period}
          selected={period !== PERIOD_FILTER_ALL}
          actionLabel={period === PERIOD_FILTER_ALL ? "선택하기" : "변경"}
          ariaLabel={
            period === PERIOD_FILTER_ALL ? "시기 선택하기" : `${period} 변경`
          }
          expanded={openSheet === "period"}
          onOpen={() => setOpenSheet("period")}
        />
      </section>

      <ExploreFilterSheet
        open={openSheet === "museum"}
        title={location === "해외" ? "해외 소장처" : "국내 소장처"}
        options={museumOptions}
        value={museum}
        searchable={museumOptions.length > 8}
        searchPlaceholder="미술관 검색"
        onSelect={onMuseumChange}
        onClose={closeSheet}
      />
      <ExploreFilterSheet
        open={openSheet === "movement"}
        title="사조"
        options={movementOptions}
        value={movement}
        searchable={movementOptions.length > 8}
        searchPlaceholder="사조 검색"
        onSelect={onMovementChange}
        onClose={closeSheet}
      />
      <ExploreFilterSheet
        open={openSheet === "period"}
        title="시기"
        options={periodOptions}
        value={period}
        searchable={false}
        size="comfortable"
        onSelect={onPeriodChange}
        onClose={closeSheet}
      />
    </div>
  );
}

function FilterSelectRow({
  value,
  selected,
  actionLabel,
  ariaLabel,
  expanded,
  onOpen,
}: {
  value: string;
  selected: boolean;
  actionLabel?: string;
  ariaLabel: string;
  expanded: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-label={ariaLabel}
      onClick={onOpen}
      className="flex min-h-10 min-w-0 flex-1 items-center justify-between gap-3 py-1.5 text-left"
    >
      <span
        className={cn(
          "min-w-0 truncate text-sm",
          selected ? "text-foreground" : "text-foreground/80",
        )}
      >
        {value}
      </span>
      <span className="flex shrink-0 items-center gap-0.5 text-xs tracking-wide text-muted-foreground">
        {actionLabel}
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
      </span>
    </button>
  );
}
