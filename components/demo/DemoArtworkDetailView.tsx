"use client";

// FROZEN WANTED DEMO — do not modify unless explicitly requested

import { AddToCollectionButton } from "@/components/demo/ui/AddToCollectionButton";
import {
  ArtworkFillList,
  toArtworkFillItems,
} from "@/components/demo/ui/ArtworkFillList";
import { ArtworkHeroImage } from "@/components/demo/ui/ArtworkImage";
import { DocentChat } from "@/components/demo/DemoDocentChat";
import { EditorialTabs } from "@/components/EditorialTabs";
import { SaveButton } from "@/components/demo/ui/SaveButton";
import { ViewTracker } from "@/components/ViewTracker";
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
  artistDisplayBio,
  artistDisplayMovement,
  artistDisplayNationality,
  artistLifespan,
  type ArtistProfile,
} from "@/lib/exhibition";
import { isPlaceholderArtistName } from "@/lib/localized-text";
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
  initialTab?: DetailTab;
};

export function ArtworkDetailView({
  artwork,
  sources,
  artistPanel,
  relatedWorks,
  initialTab = "story",
}: ArtworkDetailViewProps) {
  const [tab, setTab] = useState<DetailTab>(initialTab);
  const title = artworkDisplayTitle(artwork);
  const artist = artworkDisplayArtist(artwork);
  const year = artwork.year_text?.trim() || null;
  const sourceUrl = sources[0]?.url ?? artwork.source_url;

  return (
    <article className="pb-8">
      <ViewTracker artworkId={artwork.id} />

      <header className="flex min-h-11 items-center px-5 py-2">
        <Link
          href="/home"
          className="text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
      </header>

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

      <div className="px-5 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
              {title}
            </h1>
            <p className="mt-1.5 text-[13px] text-muted-foreground">
              {artist}
              {year ? ` · ${year}` : ""}
            </p>
          </div>
          <SaveButton artworkId={artwork.id} />
        </div>
        <div className="mt-2">
          <AddToCollectionButton artworkId={artwork.id} />
        </div>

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
            <DocentChat artwork={artwork} sources={sources} embedded />
          ) : null}
        </div>
      </div>

      {relatedWorks}
    </article>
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
      <p className="max-w-[16rem] break-keep font-serif text-[1.45rem] leading-snug">{title}</p>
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
    <dl className="mt-4 grid grid-cols-[4.25rem_1fr] gap-x-3 gap-y-1.5 text-[13px]">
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
          <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-foreground/85">
            {description}
          </p>
        </section>
      ) : null}
      {historicalContext ? (
        <section>
          <h2 className="text-[11px] tracking-[0.16em] text-muted-foreground">
            작품의 배경
          </h2>
          <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-foreground/85">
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
}: {
  artwork: Artwork;
  artistProfile: ArtistProfile | null;
  sameArtistWorks: Artwork[];
}) {
  const displayName =
    artistProfile?.name_ko?.trim() ||
    artwork.artist_ko?.trim() ||
    artworkDisplayArtist(artwork);
  const originalName = artistOriginalName(artwork, artistProfile, displayName);
  const lifespan = artistLifespan(artistProfile);
  const nationality = artistDisplayNationality(artistProfile);
  const movement =
    artistDisplayMovement(artistProfile) ?? artworkDisplayMovement(artwork);
  const bio = artistDisplayBio(artistProfile);
  const sourceUrl = artistProfile?.source_url?.trim() || null;
  const facts = [lifespan, nationality, movement].filter(Boolean);

  return (
    <div>
      <p className="font-serif text-[1.08rem] leading-snug">{displayName}</p>
      {originalName ? (
        <p className="mt-0.5 text-[12px] tracking-wide text-muted-foreground">
          {originalName}
        </p>
      ) : null}
      {facts.length > 0 ? (
        <p className="mt-1.5 text-[12px] text-muted-foreground">{facts.join(" · ")}</p>
      ) : null}
      {bio ? (
        <p className="mt-2.5 text-[13px] leading-relaxed text-foreground/85">{bio}</p>
      ) : null}
      {sourceUrl ? (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block text-[12px] tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
        >
          출처
        </a>
      ) : null}

      {sameArtistWorks.length > 0 ? (
        <ArtworkFillList
          items={toArtworkFillItems(sameArtistWorks)}
          limit={3}
          variant="compact"
          prefetch
          heading={
            <h3 className="mt-5 font-serif text-[1.05rem] leading-snug">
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
        <h2 className="px-5 font-serif text-[1.1rem] leading-snug">
          함께 보면 좋은 작품
        </h2>
      }
      sectionClassName="mt-5"
      listClassName="mt-3 flex gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
    />
  );
}

function artistOriginalName(
  artwork: Artwork,
  profile: ArtistProfile | null,
  displayName: string,
): string | null {
  const original =
    profile?.name_en?.trim() ||
    profile?.canonical_name?.trim() ||
    artwork.artist?.trim() ||
    null;
  if (!original || original === displayName || isPlaceholderArtistName(original)) {
    return null;
  }
  return original;
}
