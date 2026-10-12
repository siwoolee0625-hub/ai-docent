"use client";

// FROZEN WANTED DEMO — do not modify unless explicitly requested

import { ArtworkFillList } from "@/components/demo/ui/ArtworkFillList";
import { EditorialTabs } from "@/components/EditorialTabs";
import { ExhibitionCard } from "@/components/demo/ui/ExhibitionCard";
import {
  TASTE_RECOMMENDATION_LIMIT,
  type ArtworkRecommendation,
} from "@/lib/artwork-recommendations";
import type { ExhibitionRecommendation } from "@/lib/exhibition-recommendations";
import {
  TASTE_MIN_FAVORITES,
  type TasteCount,
  type TasteProfile,
} from "@/lib/taste-profile";
import { PageHeader } from "@/components/PageHeader";
import Link from "next/link";
import { useState } from "react";

type TasteTab = "artworks" | "exhibitions";

const TABS: { id: TasteTab; label: string }[] = [
  { id: "artworks", label: "작품 추천" },
  { id: "exhibitions", label: "전시 추천" },
];

type TasteViewProps = {
  profile: TasteProfile | null;
  loadError: string | null;
  artworkRecommendations: ArtworkRecommendation[];
  exhibitionRecommendations: ExhibitionRecommendation[];
  hasExhibitions: boolean;
  sampleArtworkRecommendations?: ArtworkRecommendation[];
};

export function TasteView({
  profile,
  loadError,
  artworkRecommendations,
  exhibitionRecommendations,
  hasExhibitions,
  sampleArtworkRecommendations = [],
}: TasteViewProps) {
  const [tab, setTab] = useState<TasteTab>("artworks");

  return (
    <div className="page-screen">
      <PageHeader title="취향" />

      {loadError ? (
        <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">{loadError}</p>
      ) : profile ? (
        <>
          <TasteProfileBody profile={profile} />
          <EditorialTabs
            className="mt-5"
            tabs={TABS}
            value={tab}
            onChange={setTab}
            idPrefix="taste"
          />
          <div
            role="tabpanel"
            id={`taste-panel-${tab}`}
            aria-labelledby={`taste-${tab}`}
          >
            {tab === "artworks" ? (
              <>
                <TasteArtworkRecommendations
                  ready={profile.ready}
                  recommendations={artworkRecommendations}
                />
                {!profile.ready && sampleArtworkRecommendations.length > 0 ? (
                  <TasteSampleRecommendations
                    recommendations={sampleArtworkRecommendations}
                  />
                ) : null}
              </>
            ) : (
              <TasteExhibitionRecommendations
                ready={profile.ready}
                items={exhibitionRecommendations}
                hasCatalog={hasExhibitions}
              />
            )}
          </div>
        </>
      ) : (
        <p className="mt-3.5 text-[13px] text-muted-foreground">저장한 작품을 살펴보는 중이에요.</p>
      )}
    </div>
  );
}

function TasteProfileBody({ profile }: { profile: TasteProfile }) {
  if (!profile.ready) {
    return (
      <>
        <p className="mt-3.5 text-[13px] leading-relaxed text-foreground/80">
          작품을 조금 더 저장하면 취향을 분석해드릴게요.
        </p>
        <p className="mt-1.5 text-[12px] tracking-wide text-muted-foreground">
          지금은 {profile.favoriteCount}점이에요. {TASTE_MIN_FAVORITES}점부터 살펴볼 수
          있어요.
        </p>
        <Link
          href="/explore"
          prefetch
          className="mt-3 inline-block min-h-9 text-[12px] tracking-wide text-foreground/80 underline decoration-border underline-offset-4 hover:text-foreground"
        >
          작품 둘러보기
        </Link>
      </>
    );
  }

  const hasAnySignal =
    profile.artists.length > 0 ||
    profile.movements.length > 0 ||
    profile.periods.length > 0 ||
    profile.museums.length > 0 ||
    profile.countries.length > 0;

  return (
    <>
      <p className="mt-3.5 text-[13px] leading-relaxed text-foreground/80">
        저장한 작품을 바탕으로 취향을 살펴봤어요.
      </p>
      <p className="mt-1 text-[12px] tracking-wide text-muted-foreground">
        저장한 작품 {profile.favoriteCount}점
      </p>

      {!hasAnySignal ? (
        <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
          저장한 작품에는 아직 작가, 사조, 시대, 미술관 정보가 충분하지 않아요.
        </p>
      ) : null}

      <TasteCard
        title="가장 많이 저장한 작가"
        summary={profile.summaries.artist}
        items={profile.artists}
      />
      <TasteCard
        title="관심 있는 사조"
        summary={profile.summaries.movement}
        items={profile.movements}
      />
      <TasteCard
        title="자주 본 시대"
        summary={profile.summaries.period}
        items={profile.periods}
      />
      <TasteCard
        title="자주 저장한 미술관"
        summary={profile.summaries.museum}
        items={profile.museums}
      />
      <TasteCard
        title="자주 저장한 나라"
        summary={profile.summaries.country}
        items={profile.countries}
      />
    </>
  );
}

function TasteArtworkRecommendations({
  ready,
  recommendations,
}: {
  ready: boolean;
  recommendations: ArtworkRecommendation[];
}) {
  if (!ready) {
    return (
      <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
        {TASTE_MIN_FAVORITES}점을 저장하면 여기에 작품 추천이 보여요.
      </p>
    );
  }

  if (recommendations.length === 0) {
    return (
      <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
        지금은 취향과 겹치는 다른 작품을 찾지 못했어요.
      </p>
    );
  }

  return (
    <ArtworkFillList
      items={recommendations.map((item) => ({
        artwork: item.artwork,
        reason: item.reason,
      }))}
      limit={TASTE_RECOMMENDATION_LIMIT}
      prefetch
      listClassName="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-5"
    />
  );
}

function TasteSampleRecommendations({
  recommendations,
}: {
  recommendations: ArtworkRecommendation[];
}) {
  return (
    <div className="mt-6">
      <p className="text-[12px] tracking-wide text-muted-foreground">
        체험용 샘플 추천
      </p>
      <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
        저장한 작품의 취향이 아니라, 체험을 위해 보여주는 샘플이에요.
      </p>
      <ArtworkFillList
        items={recommendations.map((item) => ({
          artwork: item.artwork,
          reason: item.reason,
        }))}
        limit={TASTE_RECOMMENDATION_LIMIT}
        prefetch
        listClassName="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-5"
      />
    </div>
  );
}

function TasteExhibitionRecommendations({
  ready,
  items,
  hasCatalog,
}: {
  ready: boolean;
  items: ExhibitionRecommendation[];
  hasCatalog: boolean;
}) {
  if (!ready) {
    return (
      <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
        {TASTE_MIN_FAVORITES}점을 저장하면 여기에 전시 추천이 보여요.
      </p>
    );
  }

  if (!hasCatalog) {
    return (
      <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
        지금은 추천할 전시 자료가 없어요.
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-3.5">
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          아직 취향과 겹치는 전시를 찾지 못했어요.
        </p>
        <Link
          href="/exhibitions"
          prefetch
          className="mt-3 inline-block text-xs tracking-wide text-foreground/80 underline decoration-border underline-offset-4 hover:text-foreground"
        >
          전시 둘러보기
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-3.5 space-y-2.5">
      {items.map((item) => (
        <li key={item.exhibition.id}>
          <ExhibitionCard
            exhibition={item.exhibition}
            reason={item.reason}
          />
        </li>
      ))}
    </ul>
  );
}

function TasteCard({
  title,
  summary,
  items,
}: {
  title: string;
  summary?: string | null;
  items: TasteCount[];
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mt-4">
      <h2 className="font-serif text-[1.05rem] leading-snug">{title}</h2>
      {summary ? (
        <p className="mt-1 text-[13px] leading-relaxed text-foreground/80">
          {summary}
        </p>
      ) : null}
      <ul className="mt-2 divide-y divide-border/70 border-y border-border/70">
        {items.map((item) => (
          <li key={item.key} className="py-2">
            <p className="font-serif text-[1.02rem] leading-snug">{item.label}</p>
            <p className="mt-0.5 text-[11px] tracking-wide text-muted-foreground">
              저장 작품 {item.count}개
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
