"use client";

import { AddToCollectionButton } from "@/components/AddToCollectionButton";
import { ArtworkFillList } from "@/components/ArtworkFillList";
import { toArtworkFillItems } from "@/lib/artwork-fill-items";
import { ArtworkHeroImage } from "@/components/ArtworkImage";
import { DocentChat } from "@/components/DocentChat";
import { EditorialTabs } from "@/components/EditorialTabs";
import { SaveButton } from "@/components/SaveButton";
import { ShareButton } from "@/components/ShareButton";
import { ArtworkViewRecorder } from "@/components/ArtworkViewRecorder";
import type { SharePayload } from "@/lib/share";
import {
  artworkDisplayArtist,
  artworkDisplayCountry,
  artworkDisplayDescription,
  artworkDisplayHistoricalContext,
  artworkDisplayMedium,
  artworkDisplayMovement,
  artworkDisplayPeriod,
  artworkDisplayTitle,
  artworkImageAlt,
  artworkMuseumName,
  artworkOriginalArtist,
  type Artwork,
  type ArtworkSourceRef,
} from "@/lib/artwork";
import {
  artistDisplayMovement,
  artistDisplayNationality,
  artistLifespan,
  type ArtistProfile,
} from "@/lib/exhibition";
import { CuratedArtistProfileSections } from "@/components/CuratedArtistProfileSections";
import { artistDescriptorFromProfile, artistDescriptorLine } from "@/lib/artist-descriptor";
import {
  curatedArtistArtStyle,
  curatedArtistLife,
  curatedArtistLifespan,
} from "@/lib/curated-artist-info";
import { resolveArtistNameFields } from "@/lib/artist-identity";
import { isPlaceholderArtistName } from "@/lib/localized-text";
import {
  ARTWORK_IMAGE_UNAVAILABLE_DETAIL,
  ARTWORK_IMAGE_UNAVAILABLE_LABEL,
  isExploreGridArtwork,
} from "@/lib/korean-discovery-images";
import Link from "next/link";
import { useState, type ReactNode } from "react";

export type DetailTab = "story" | "artist" | "chat";

const TABS: { id: DetailTab; label: string }[] = [
  { id: "story", label: "작품 이야기" },
  { id: "artist", label: "작가" },
  { id: "chat", label: "AI에게 질문" },
];

type ArtworkDetailViewProps = {
  artwork: Artwork;
  sources: ArtworkSourceRef[];
  artistPanel: ReactNode;
  relatedWorks: ReactNode;
  reflectionPanel?: ReactNode;
  publicNotesPanel?: ReactNode;
  visitAction?: ReactNode;
  artistHref?: string | null;
  initialTab?: DetailTab;
  share?: SharePayload | null;
};

export function ArtworkDetailView({
  artwork,
  sources,
  artistPanel,
  relatedWorks,
  reflectionPanel,
  publicNotesPanel,
  visitAction,
  artistHref = null,
  initialTab = "story",
  share = null,
}: ArtworkDetailViewProps) {
  const [tab, setTab] = useState<DetailTab>(initialTab);
  const title = artworkDisplayTitle(artwork);
  const artist = artworkDisplayArtist(artwork);
  const year = artwork.year_text?.trim() || null;
  const artistDescriptor = artistDescriptorLine(artwork);
  const sourceUrl = sources[0]?.url ?? artwork.source_url;
  const imageCardEligible = isExploreGridArtwork(artwork);
  const officialCollectionUrl = artwork.source_url?.trim() || null;

  return (
    <article className="pb-8">
      <ArtworkViewRecorder artworkId={artwork.id} />

      <header className="flex min-h-11 items-center justify-between gap-3 px-5 py-2">
        <Link
          href="/home"
          className="app-back-control text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
        {share ? <ShareButton payload={share} /> : null}
      </header>

      {imageCardEligible ? (
        <ArtworkHeroImage
          artwork={artwork}
          fallbackLabel={title}
          alt={artworkImageAlt(artwork)}
          priority
          sizes="(max-width: 480px) 100vw, 480px"
          className="object-contain"
          debugArtwork={{
            id: artwork.id,
            title,
            source: artwork.external_source,
          }}
          fallback={
            <HeroTextFallback title={title} artist={artist} year={year} />
          }
        />
      ) : (
        <ImageRestrictedHero
          title={title}
          artist={artist}
          year={year}
          officialUrl={officialCollectionUrl}
        />
      )}

      <div className="px-5 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="type-editorial-title break-keep">
              {title}
            </h1>
            <p className="mt-1.5 text-[13px] text-muted-foreground">
              {artistHref ? (
                <Link
                  href={artistHref}
                  className="underline decoration-border underline-offset-4 hover:text-foreground"
                >
                  {artist}
                </Link>
              ) : (
                artist
              )}
              {year ? ` · ${year}` : ""}
            </p>
            {artistDescriptor ? (
              <p className="mt-1 text-[12px] text-muted-foreground">
                {artistDescriptor}
              </p>
            ) : null}
          </div>
          <SaveButton artworkId={artwork.id} />
        </div>
        <div className="mt-2">
          <AddToCollectionButton artworkId={artwork.id} />
        </div>
        {visitAction}

        <CoreMetadata artwork={artwork} />
        <ExtraMetadata artwork={artwork} />

        {sourceUrl || artwork.is_public_domain ? (
          <p className="mt-3 text-[11px] tracking-wide text-muted-foreground">
            {sourceUrl ? (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-border underline-offset-4 hover:text-foreground"
              >
                출처
              </a>
            ) : null}
            {sourceUrl && artwork.is_public_domain ? " · " : null}
            {artwork.is_public_domain ? "퍼블릭 도메인" : null}
          </p>
        ) : null}

        {reflectionPanel}
        {publicNotesPanel}

        <hr className="editorial-divider mt-5" />

        <EditorialTabs
          className="mt-4"
          tabs={TABS}
          value={tab}
          onChange={setTab}
          idPrefix="artwork-detail"
        />

        <div
          role="tabpanel"
          id={`artwork-detail-panel-${tab}`}
          aria-labelledby={`artwork-detail-${tab}`}
          className="pt-3.5"
          hidden={false}
        >
          {tab === "story" ? <StoryPanel artwork={artwork} /> : null}
          <div hidden={tab !== "artist"}>{artistPanel}</div>
          {tab === "chat" ? (
            <DocentChat
              key={artwork.id}
              artwork={artwork}
              sources={sources}
              embedded
            />
          ) : null}
        </div>
      </div>

      {relatedWorks}
    </article>
  );
}

function ImageRestrictedHero({
  title,
  artist,
  year,
  officialUrl,
}: {
  title: string;
  artist: string;
  year: string | null;
  officialUrl: string | null;
}) {
  return (
    <div className="flex aspect-[4/5] w-full flex-col items-center justify-center bg-[hsl(36_22%_93%)] px-8 text-center">
      <p className="text-[11px] tracking-[0.16em] text-muted-foreground">
        {ARTWORK_IMAGE_UNAVAILABLE_LABEL}
      </p>
      <p className="mt-3 max-w-[20rem] text-[13px] leading-relaxed text-muted-foreground">
        {ARTWORK_IMAGE_UNAVAILABLE_DETAIL}
      </p>
      <p className="mt-5 max-w-[16rem] break-keep font-medium text-[1.45rem] leading-snug">
        {title}
      </p>
      <p className="mt-2.5 text-[13px] text-muted-foreground">{artist}</p>
      {year ? (
        <p className="mt-0.5 text-[13px] text-muted-foreground">{year}</p>
      ) : null}
      {officialUrl ? (
        <a
          href={officialUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-5 text-[13px] tracking-wide text-foreground underline decoration-border underline-offset-4 hover:text-foreground"
        >
          공식 소장 정보 보기
        </a>
      ) : null}
    </div>
  );
}

function HeroTextFallback({
  title,
  artist,
  year,
}: {
  title: string;
  artist: string;
  year: string | null;
}) {
  return (
    <div className="flex aspect-[4/5] w-full flex-col items-center justify-center bg-[hsl(36_22%_93%)] px-8 text-center">
    <p className="max-w-[16rem] break-keep font-medium text-[1.45rem] leading-snug">{title}</p>
      <p className="mt-2.5 text-[13px] text-muted-foreground">{artist}</p>
      {year ? (
        <p className="mt-0.5 text-[13px] text-muted-foreground">{year}</p>
      ) : null}
    </div>
  );
}

function CoreMetadata({ artwork }: { artwork: Artwork }) {
  const rows = [
    { label: "재료", value: artworkDisplayMedium(artwork) },
    { label: "사조", value: artworkDisplayMovement(artwork) },
    { label: "소장처", value: artworkMuseumName(artwork) },
  ].filter((row) => Boolean(row.value));

  if (rows.length === 0) {
    return null;
  }

  return (
    <dl className="type-meta mt-4 grid grid-cols-[4.25rem_1fr] gap-x-3 gap-y-1.5 text-muted-foreground">
      {rows.map((row) => (
        <div key={row.label} className="contents">
          <dt className="text-[12px] text-muted-foreground">{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ExtraMetadata({ artwork }: { artwork: Artwork }) {
  const movement = artworkDisplayMovement(artwork);
  const period = artworkDisplayPeriod(artwork);
  const country = artworkDisplayCountry(artwork);
  const rawTitle = artwork.title.trim();
  const originalTitle =
    rawTitle && rawTitle !== artworkDisplayTitle(artwork) ? rawTitle : null;
  const originalArtist = artworkOriginalArtist(artwork);
  const periodValue = period && period !== movement ? period : null;

  const rows = [
    { label: "시기", value: periodValue },
    { label: "나라", value: country },
    { label: "원제", value: originalTitle },
    { label: "작가 원명", value: originalArtist },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));

  if (rows.length === 0) {
    return null;
  }

  return (
    <details className="mt-3">
      <summary className="cursor-pointer text-[12px] tracking-wide text-muted-foreground hover:text-foreground">
        더보기
      </summary>
      <dl className="mt-2 grid grid-cols-[4.25rem_1fr] gap-x-3 gap-y-1.5 text-[13px]">
        {rows.map((row) => (
          <div key={row.label} className="contents">
            <dt className="text-[12px] text-muted-foreground">{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function StoryPanel({
  artwork,
}: {
  artwork: Artwork;
}) {
  const description = artworkDisplayDescription(artwork);
  const historicalContext = artworkDisplayHistoricalContext(artwork);

  if (!description && !historicalContext) {
    return (
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        이 작품에 대한 설명 자료는 아직 확인되지 않았어요.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {description ? (
        <section>
          <h2 className="text-[11px] tracking-[0.16em] text-muted-foreground">
            작품 한눈에 보기
          </h2>
          <p className="type-body mt-2 whitespace-pre-wrap text-foreground/90">
            {description}
          </p>
        </section>
      ) : null}
      {historicalContext ? (
        <section>
          <h2 className="text-[11px] tracking-[0.16em] text-muted-foreground">
            작품의 배경
          </h2>
          <p className="type-body mt-2 whitespace-pre-wrap text-foreground/90">
            {historicalContext}
          </p>
        </section>
      ) : null}
    </div>
  );
}

export function ArtworkArtistPanel({
  artwork,
  artistProfile,
  sameArtistWorks,
  artistHref = null,
}: {
  artwork: Artwork;
  artistProfile: ArtistProfile | null;
  sameArtistWorks: Artwork[];
  artistHref?: string | null;
}) {
  const profileName = artistProfile?.name_ko?.trim() || null;
  const displayName =
    (profileName && !isPlaceholderArtistName(profileName) ? profileName : null) ||
    artworkDisplayArtist(artwork);
  const originalName = artistOriginalName(artwork, artistProfile, displayName);
  const lifespan =
    curatedArtistLifespan(artistProfile) ||
    curatedArtistLifespan(artwork) ||
    artistLifespan(artistProfile);
  const nationality = artistDisplayNationality(artistProfile);
  const movement =
    artistDisplayMovement(artistProfile) ?? artworkDisplayMovement(artwork);
  const descriptor =
    artistDescriptorFromProfile(artistProfile) ||
    artistDescriptorLine(artwork);
  const lifeKo =
    curatedArtistLife(artistProfile) || curatedArtistLife(artwork);
  const artStyleKo =
    curatedArtistArtStyle(artistProfile) || curatedArtistArtStyle(artwork);
  const facts = [lifespan, nationality, !descriptor ? movement : null].filter(
    Boolean,
  );
  const hasStructuredProfile = Boolean(lifeKo || artStyleKo);

  return (
    <div>
      <h2 className="text-[11px] tracking-[0.16em] text-muted-foreground">
        작가 한눈에 보기
      </h2>

      {artistHref ? (
        <Link
          href={artistHref}
          className="mt-2 block text-[1.08rem] leading-snug underline decoration-border underline-offset-4 hover:text-foreground"
        >
          {displayName}
        </Link>
      ) : (
        <p className="mt-2 text-[1.08rem] leading-snug">{displayName}</p>
      )}
      {originalName ? (
        <p className="mt-0.5 text-[12px] tracking-wide text-muted-foreground">
          {originalName}
        </p>
      ) : null}
      {descriptor ? (
        <p className="mt-1.5 text-[12px] text-muted-foreground">{descriptor}</p>
      ) : facts.length > 0 ? (
        <p className="mt-1.5 text-[12px] text-muted-foreground">{facts.join(" · ")}</p>
      ) : null}
      {!descriptor && facts.length === 0 && movement ? (
        <p className="mt-1.5 text-[12px] text-muted-foreground">{movement}</p>
      ) : null}
      {hasStructuredProfile ? (
        <CuratedArtistProfileSections
          className="mt-3"
          lifeKo={lifeKo}
          artStyleKo={artStyleKo}
          lifespan={descriptor ? lifespan : null}
        />
      ) : null}

      {sameArtistWorks.length > 0 ? (
        <ArtworkFillList
          items={toArtworkFillItems(sameArtistWorks)}
          limit={3}
          variant="compact"
          prefetch
          heading={
            <h3 className="mt-5 font-medium text-[1.05rem] leading-snug">
              이 작가의 다른 작품
            </h3>
          }
          listClassName="mt-3 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]"
        />
      ) : null}
    </div>
  );
}

export function ArtworkRelatedRail({ artworks }: { artworks: Artwork[] }) {
  if (artworks.length === 0) {
    return null;
  }

  return (
    <ArtworkFillList
      items={toArtworkFillItems(artworks)}
      limit={3}
      variant="compact"
      prefetch
      heading={
        <h2 className="px-5 font-medium text-[1.1rem] leading-snug">
          함께 보면 좋은 작품
        </h2>
      }
      sectionClassName="mt-5"
      listClassName="mt-3 flex gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
    />
  );
}

export function ArtworkRelatedSections({
  sameArtistWorks,
  similarWorks,
}: {
  sameArtistWorks: Artwork[];
  similarWorks: Artwork[];
}) {
  if (sameArtistWorks.length === 0 && similarWorks.length === 0) {
    return null;
  }

  return (
    <div className="mt-8 space-y-7">
      <RelatedArtworkSection
        heading="같은 작가의 작품"
        artworks={sameArtistWorks}
      />
      <RelatedArtworkSection heading="비슷한 작품" artworks={similarWorks} />
    </div>
  );
}

function RelatedArtworkSection({
  heading,
  artworks,
}: {
  heading: string;
  artworks: Artwork[];
}) {
  if (artworks.length === 0) {
    return null;
  }

  return (
    <ArtworkFillList
      items={toArtworkFillItems(artworks)}
      limit={4}
      variant="grid"
      prefetch
      heading={
        <h2 className="px-5 font-medium text-[1.1rem] leading-snug">
          {heading}
        </h2>
      }
      listClassName="mt-3 grid grid-cols-2 gap-x-3 gap-y-5 px-5"
    />
  );
}

function artistOriginalName(
  artwork: Artwork,
  profile: ArtistProfile | null,
  displayName: string,
): string | null {
  const resolvedArtist = resolveArtistNameFields(artwork).artist?.trim() || null;
  const original =
    profile?.name_en?.trim() ||
    profile?.canonical_name?.trim() ||
    resolvedArtist ||
    null;
  if (!original || original === displayName || isPlaceholderArtistName(original)) {
    return null;
  }
  return original;
}
