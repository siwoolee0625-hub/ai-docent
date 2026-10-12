"use client";

// FROZEN WANTED DEMO — do not modify unless explicitly requested

import { EditorialTabs } from "@/components/EditorialTabs";
import { ExhibitionSection } from "@/components/demo/ui/ExhibitionSection";
import { PageHeader } from "@/components/PageHeader";
import type { Artwork } from "@/lib/artwork";
import type { Exhibition } from "@/lib/exhibition";
import {
  EXHIBITIONS_PAGE_REASON_LIMIT,
  recommendExhibitions,
} from "@/lib/exhibition-recommendations";
import { partitionExhibitions } from "@/lib/exhibitions";
import { useMemo, useState } from "react";

type ExhibitionsTab = "recommended" | "current" | "upcoming";

const TABS: { id: ExhibitionsTab; label: string }[] = [
  { id: "recommended", label: "추천" },
  { id: "current", label: "진행 중" },
  { id: "upcoming", label: "예정" },
];

type ExhibitionsViewProps = {
  exhibitions: Exhibition[];
  favorites: Artwork[];
};

export function DemoExhibitionsView({
  exhibitions,
  favorites,
}: ExhibitionsViewProps) {
  const [tab, setTab] = useState<ExhibitionsTab>("recommended");
  const { current, upcoming } = partitionExhibitions(exhibitions);
  const recommended = useMemo(
    () =>
      recommendExhibitions(favorites, exhibitions, {
        limit: EXHIBITIONS_PAGE_REASON_LIMIT,
      }),
    [exhibitions, favorites],
  );

  return (
    <div className="page-screen">
      <PageHeader
        title="전시"
        description="국내 미술관의 진행 중·예정 전시를 모았어요."
      />

      <EditorialTabs
        className="mt-4"
        tabs={TABS}
        value={tab}
        onChange={setTab}
        idPrefix="exhibitions"
      />

      <div
        role="tabpanel"
        id={`exhibitions-panel-${tab}`}
        aria-labelledby={`exhibitions-${tab}`}
      >
        {tab === "recommended" ? (
          <ExhibitionSection
            items={recommended}
            empty="지금은 추천할 전시 자료가 없어요."
          />
        ) : null}
        {tab === "current" ? (
          <ExhibitionSection
            items={current}
            empty="지금은 진행 중인 전시 자료가 없어요."
          />
        ) : null}
        {tab === "upcoming" ? (
          <ExhibitionSection
            items={upcoming}
            empty="곧 시작하는 전시 자료가 아직 없어요."
          />
        ) : null}
      </div>
    </div>
  );
}
