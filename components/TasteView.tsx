import { ArtworkFillList } from "@/components/ArtworkFillList";
import { ArtworkImage } from "@/components/ArtworkImage";
import { ExhibitionCard } from "@/components/ExhibitionCard";
import { PageHeader } from "@/components/PageHeader";
import { TasteCard } from "@/components/TasteCard";
import {
  TasteStarterEntryCta,
  TasteStarterRetakeLink,
} from "@/components/TasteStarterCta";
import { artworkImageAlt } from "@/lib/artwork";
import { getArtworkImageUrls } from "@/lib/artwork-image";
import {
  TASTE_RECOMMENDATION_LIMIT,
  type ArtworkRecommendation,
} from "@/lib/artwork-recommendations";
import type { ArtTasteProfile, TasteArtistItem } from "@/lib/art-taste-profile";
import type { ExhibitionRecommendation } from "@/lib/exhibition-recommendations";
import type { TasteStarterStatus } from "@/lib/taste-starter";
import Link from "next/link";

type TasteViewProps = {
  profile: ArtTasteProfile | null;
  loadError: string | null;
  artworkRecommendations: ArtworkRecommendation[];
  exhibitionRecommendations: ExhibitionRecommendation[];
  hasExhibitions: boolean;
  starterStatus?: TasteStarterStatus | null;
};

export function TasteView({
  profile,
  loadError,
  artworkRecommendations,
  exhibitionRecommendations,
  hasExhibitions,
  starterStatus = null,
}: TasteViewProps) {
  return (
    <div className="page-screen">
      <PageHeader sans
        title="나의 미술 취향"
        description={
          profile?.ready ? profile.headerSummary : undefined
        }
      />

      {loadError ? (
        <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
          {loadError}
        </p>
      ) : profile ? (
        profile.ready ? (
          <>
            <TasteProfileReady profile={profile} />
            <TasteArtworkRecommendations
              recommendations={artworkRecommendations}
            />
            <TasteExhibitionRecommendations
              items={exhibitionRecommendations}
              hasCatalog={hasExhibitions}
            />
            <TasteStarterRetakeLink className="mt-8 inline-block min-h-9 text-[12px] tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground" />
          </>
        ) : (
          <TasteProfilePending
            profile={profile}
            starterStatus={starterStatus}
          />
        )
      ) : (
        <p className="mt-3.5 text-[13px] text-muted-foreground">
          저장한 작품을 살펴보는 중이에요.
        </p>
      )}
    </div>
  );
}

function TasteProfilePending({
  profile,
  starterStatus,
}: {
  profile: ArtTasteProfile;
  starterStatus: TasteStarterStatus | null;
}) {
  const showEntry = starterStatus == null;

  if (profile.favoriteCount === 0) {
    return (
      <div className="mt-3.5">
        <p className="font-medium text-[1.15rem] leading-snug">
          아직 취향을 발견하는 중이에요
        </p>
        {showEntry ? (
          <TasteStarterEntryCta />
        ) : (
          <>
            <p className="mt-2 max-w-[22rem] text-[13px] leading-relaxed text-muted-foreground">
              마음에 드는 작품을 저장하면 나만의 미술 취향을 분석해드려요.
            </p>
            <TasteStarterRetakeLink />
          </>
        )}
        <ExploreLink />
      </div>
    );
  }

  return (
    <div className="mt-3.5">
      <p className="font-medium text-[1.15rem] leading-snug">
        취향이 조금씩 쌓이고 있어요
      </p>
      <p className="mt-2 max-w-[22rem] text-[13px] leading-relaxed text-muted-foreground">
        작품을 {profile.remainingToAnalyze}점 더 저장하면 취향 분석이 시작돼요.
      </p>
      {showEntry ? <TasteStarterEntryCta /> : <TasteStarterRetakeLink />}
      <ExploreLink />
    </div>
  );
}

export function TasteProfileBody({
  profile,
  loadError,
  starterStatus = null,
}: {
  profile: ArtTasteProfile | null;
  loadError: string | null;
  starterStatus?: TasteStarterStatus | null;
}) {
  if (loadError) {
    return (
      <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
        {loadError}
      </p>
    );
  }

  if (!profile) {
    return (
      <p className="mt-3.5 text-[13px] text-muted-foreground">
        저장한 작품을 살펴보는 중이에요.
      </p>
    );
  }

  if (!profile.ready) {
    return (
      <TasteProfilePending profile={profile} starterStatus={starterStatus} />
    );
  }

  return (
    <>
      {profile.headerSummary ? (
        <p className="mt-2 max-w-[21rem] text-[13px] leading-relaxed text-muted-foreground">
          {profile.headerSummary}
        </p>
      ) : null}
      <TasteProfileReady profile={profile} />
    </>
  );
}

function TasteProfileReady({ profile }: { profile: ArtTasteProfile }) {
  return (
    <>
      {profile.keywords.length > 0 ? (
        <section className="mt-7">
        <h2 className="font-medium text-[1.05rem] leading-snug">취향 키워드</h2>
          <div className="mt-3 flex flex-wrap gap-x-2 gap-y-2">
            {profile.keywords.map((keyword) => (
              <span
                key={keyword.key}
                className="border-b border-foreground/25 pb-0.5 text-[13px] tracking-wide text-foreground/80"
              >
                {keyword.label}
              </span>
            ))}
          </div>
        </section>
      ) : null}

      <TasteArtistSection profile={profile} />

      <TasteCard title="자주 보는 사조" items={profile.movements} />

      <TasteCard
        title="자주 보는 시기"
        items={profile.periods}
        countKind="share"
      />

      <TasteCard title="자주 저장한 표현 방식" items={profile.mediums} />
    </>
  );
}

function TasteArtistSection({ profile }: { profile: ArtTasteProfile }) {
  if (profile.artists.length === 0) {
    return null;
  }

  const title =
    profile.artistMode === "ranked" ? "자주 저장한 작가" : "최근 저장한 작가";

  return (
    <section className="mt-8">
    <h2 className="font-medium text-[1.05rem] leading-snug">{title}</h2>
      <ul className="mt-3 divide-y divide-border/70 border-y border-border/70">
        {profile.artists.map((artist) => (
          <TasteArtistRow key={artist.key} artist={artist} />
        ))}
      </ul>
    </section>
  );
}

function TasteArtistRow({ artist }: { artist: TasteArtistItem }) {
  const artwork = artist.representative;
  const imageUrls = artwork ? getArtworkImageUrls(artwork, "card") : null;
  const hasImage = Boolean(imageUrls && imageUrls.candidates.length > 0);
  const body = (
    <>
      {artwork && hasImage ? (
        <div className="relative h-[4.35rem] w-[3.25rem] shrink-0 overflow-hidden bg-[hsl(36_22%_92%)]">
          <ArtworkImage
            imageUrls={imageUrls}
            alt={artworkImageAlt(artwork)}
            sizes="52px"
            className="object-cover"
            displaySize="card"
            unavailableMode="quiet"
          />
        </div>
      ) : null}
      <div className="min-w-0">
        <p className="truncate text-[1.02rem] leading-snug">
          {artist.label}
        </p>
        <p className="mt-0.5 text-[12px] tracking-wide text-muted-foreground">
          {artist.count}점
        </p>
      </div>
    </>
  );

  if (!artwork) {
    return <li className="flex items-center gap-3 py-2.5">{body}</li>;
  }

  return (
    <li>
      <Link
        href={`/artwork/${artwork.id}`}
        prefetch
        className="flex items-center gap-3 py-2.5"
      >
        {body}
      </Link>
    </li>
  );
}

export function TasteArtworkRecommendations({
  recommendations,
}: {
  recommendations: ArtworkRecommendation[];
}) {
  return (
    <section className="mt-10 border-t border-border/70 pt-7">
    <h2 className="font-medium text-[1.05rem] leading-snug">취향에 맞는 작품</h2>
      {recommendations.length === 0 ? (
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          지금은 취향과 겹치는 다른 작품을 찾지 못했어요.
        </p>
      ) : (
        <ArtworkFillList
          items={recommendations.map((item) => ({
            artwork: item.artwork,
            reason: item.reason,
          }))}
          limit={TASTE_RECOMMENDATION_LIMIT}
          prefetch
          listClassName="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-5"
        />
      )}
      <TasteAnalysisDisclosure />
    </section>
  );
}

function TasteAnalysisDisclosure() {
  return (
    <details className="mt-8">
      <summary className="cursor-pointer text-[12px] tracking-wide text-muted-foreground underline decoration-border underline-offset-4">
        이 취향은 어떻게 분석했나요?
      </summary>
      <p className="mt-2 max-w-[24rem] text-[13px] leading-relaxed text-muted-foreground">
        저장한 작품의 작가, 사조, 제작 시기 등의 공통점을 바탕으로 분석해요.
        작품을 더 저장할수록 취향 결과가 달라질 수 있어요.
      </p>
    </details>
  );
}

export function TasteExhibitionRecommendations({
  items,
  hasCatalog,
}: {
  items: ExhibitionRecommendation[];
  hasCatalog: boolean;
}) {
  if (!hasCatalog || items.length === 0) {
    return null;
  }

  const personalized = items.some((item) => item.personalized);
  const title = personalized ? "취향과 연결된 전시" : "지금 볼 수 있는 전시";

  return (
    <section className="mt-10 border-t border-border/70 pt-7">
    <h2 className="font-medium text-[1.05rem] leading-snug">{title}</h2>
      <ul className="mt-3.5 space-y-2.5">
        {items.map((item) => (
          <li key={item.exhibition.id}>
            <ExhibitionCard
              exhibition={item.exhibition}
              reason={item.personalized ? item.reason : null}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ExploreLink() {
  return (
    <Link
      href="/explore"
      prefetch
      className="mt-4 inline-block min-h-9 text-[12px] tracking-wide text-foreground/80 underline decoration-border underline-offset-4 hover:text-foreground"
    >
      작품 둘러보기
    </Link>
  );
}
