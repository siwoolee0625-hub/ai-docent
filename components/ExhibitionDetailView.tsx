"use client";

import { ArtworkFillList } from "@/components/ArtworkFillList";
import { toArtworkFillItems } from "@/lib/artwork-fill-items";
import { ArtworkImage } from "@/components/ArtworkImage";
import { EditorialTabs } from "@/components/EditorialTabs";
import { ExhibitionSaveButton } from "@/components/ExhibitionSaveButton";
import { ShareButton } from "@/components/ShareButton";
import { buildExhibitionIntro } from "@/lib/exhibition-intro";
import type { SharePayload } from "@/lib/share";
import {
  artistDisplayDescriptor,
  artistDisplayMovement,
  artistDisplayNationality,
  artistLifespan,
  EXHIBITION_IMAGE_UNAVAILABLE_DETAIL,
  EXHIBITION_IMAGE_UNAVAILABLE_LABEL,
  EXHIBITION_OFFICIAL_INFO_LABEL,
  exhibitionArtistDisplayName,
  exhibitionArtistOriginalName,
  exhibitionDateRange,
  exhibitionPosterUrl,
  exhibitionVenueLine,
  exhibitionWorkDisplayArtist,
  exhibitionWorkDisplayTitle,
  EXHIBITION_WORKS_UNAVAILABLE_MESSAGE,
  type Exhibition,
  type ExhibitionArtist,
  type ExhibitionWork,
} from "@/lib/exhibition";
import { artistsMentionedInExhibitionTitle } from "@/lib/exhibition-title-artists";
import { exhibitionStatus, exhibitionStatusLabel } from "@/lib/exhibitions";
import {
  getArtworkImageUrls,
  isUsableArtworkImageUrl,
} from "@/lib/artwork-image";
import Link from "next/link";
import { useState, type ReactNode } from "react";

type DetailTab = "intro" | "artists" | "works" | "visit";

const TABS: { id: DetailTab; label: string }[] = [
  { id: "intro", label: "소개" },
  { id: "artists", label: "작가" },
  { id: "works", label: "작품" },
  { id: "visit", label: "관람" },
];

export function ExhibitionDetailView({
  exhibition,
  reason,
  artistsPanel,
  worksPanel,
  visitAction,
  share = null,
}: {
  exhibition: Exhibition;
  reason?: ReactNode;
  artistsPanel: ReactNode;
  worksPanel: ReactNode;
  visitAction?: ReactNode;
  share?: SharePayload | null;
}) {
  const [tab, setTab] = useState<DetailTab>("intro");
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const status = exhibitionStatus(exhibition);
  const reusablePosterUrl = exhibitionPosterUrl(exhibition);
  const posterUrl = !imageFailed ? reusablePosterUrl : null;
  const showReusablePoster = Boolean(reusablePosterUrl) && !imageFailed;
  const officialUrl = exhibition.official_url?.trim() || null;
  const intro = buildExhibitionIntro(exhibition);

  return (
    <article className="px-5 pb-4 pt-2">
      <header className="flex min-h-11 items-center justify-between gap-3 py-1.5">
        <Link
          href="/exhibitions"
          className="app-back-control text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
        <div className="flex shrink-0 items-start">
          {share ? <ShareButton payload={share} /> : null}
          <ExhibitionSaveButton
            exhibitionId={exhibition.id}
            variant="label"
            className="shrink-0"
          />
        </div>
      </header>

      {showReusablePoster && posterUrl ? (
        <div className="relative mt-2 aspect-[4/5] overflow-hidden bg-[hsl(36_22%_92%)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={posterUrl}
            alt={exhibition.title}
            width={720}
            height={900}
            loading="eager"
            decoding="async"
            className={`absolute inset-0 h-full w-full object-contain ${imageLoaded ? "opacity-100" : "opacity-0"}`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageFailed(true)}
          />
        </div>
      ) : (
        <ExhibitionImageUnavailableHero officialUrl={officialUrl} />
      )}

      <p className="type-label mt-4 text-muted-foreground">
        {exhibitionStatusLabel(status)}
      </p>
      <h1 className="type-editorial-title mt-1.5 break-keep">
        {exhibition.title}
      </h1>
      <p className="type-support mt-1.5">{exhibitionVenueLine(exhibition)}</p>
      <p className="type-meta mt-0.5 text-muted-foreground">
        {exhibitionDateRange(exhibition)}
      </p>
      {reason}
      {visitAction}

      <EditorialTabs
        className="mt-4"
        tabs={TABS}
        value={tab}
        onChange={setTab}
        idPrefix="exhibition-detail"
      />

      <div
        role="tabpanel"
        id={`exhibition-detail-panel-${tab}`}
        aria-labelledby={`exhibition-detail-${tab}`}
        className="pt-3.5"
      >
        {tab === "intro" ? <IntroPanel intro={intro} /> : null}
        <div hidden={tab !== "artists"}>{artistsPanel}</div>
        <div hidden={tab !== "works"}>{worksPanel}</div>
        {tab === "visit" ? <VisitPanel exhibition={exhibition} /> : null}
      </div>
    </article>
  );
}

function IntroPanel({
  intro,
}: {
  intro: ReturnType<typeof buildExhibitionIntro>;
}) {
  return (
    <div>
      <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-foreground/85">
        {intro.text}
      </p>
      {intro.kind === "factual" ? (
        <p className="mt-2 text-[11px] tracking-wide text-muted-foreground">
          등록된 전시 정보 기준
        </p>
      ) : null}
      {intro.sourceUrl ? (
        <a
          href={intro.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block text-[12px] tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
        >
          공식 자료 보기
        </a>
      ) : null}
    </div>
  );
}

export function ExhibitionArtistsPanel({
  artists,
  exhibitionTitle,
}: {
  artists: ExhibitionArtist[];
  exhibitionTitle?: string;
}) {
  if (artists.length > 0) {
    return (
      <ul className="divide-y divide-border/70 border-y border-border/70">
        {artists.map((artist) => (
          <li
            key={`${artist.artist_id ?? artist.artist_name}:${artist.artist_name_ko ?? ""}`}
            className="py-3"
          >
            <ArtistBlock artist={artist} />
          </li>
        ))}
      </ul>
    );
  }

  const mentioned = exhibitionTitle
    ? artistsMentionedInExhibitionTitle(exhibitionTitle)
    : [];

  if (mentioned.length > 0) {
    return (
      <div>
        <h2 className="font-medium text-[1.1rem] leading-snug">
          전시명에 언급된 작가
        </h2>
        <ul className="mt-3 divide-y divide-border/70 border-y border-border/70">
          {mentioned.map((name) => (
            <li key={name} className="py-3">
              <p className="text-[1.05rem] leading-snug">{name}</p>
            </li>
          ))}
        </ul>
        <p className="mt-2.5 text-[11px] tracking-wide text-muted-foreground">
          전시명 기준
        </p>
      </div>
    );
  }

  return (
    <p className="text-[13px] leading-relaxed text-muted-foreground">
      공식 자료에서 확인된 작가 정보가 없어요.
    </p>
  );
}

function ArtistBlock({ artist }: { artist: ExhibitionArtist }) {
  const profile = artist.profile;
  const display = exhibitionArtistDisplayName(artist);
  const original = exhibitionArtistOriginalName(artist);

  if (!profile) {
    return (
      <div>
        <p className="text-[1.05rem] leading-snug">{display}</p>
        {original ? (
          <p className="mt-0.5 text-[11px] tracking-wide text-muted-foreground">
            {original}
          </p>
        ) : null}
      </div>
    );
  }

  const lifespan = artistLifespan(profile);
  const descriptor = artistDisplayDescriptor(profile);
  const meta = [
    lifespan,
    artistDisplayNationality(profile),
    !descriptor ? artistDisplayMovement(profile) : null,
  ].filter(Boolean);
  const sourceUrl = profile.source_url?.trim() || null;

  // Keep exhibition artist list compact — full 생애/작품 특징 live on artist pages.
  return (
    <div>
      <p className="text-[1.05rem] leading-snug">{display}</p>
      {original ? (
        <p className="mt-0.5 text-[11px] tracking-wide text-muted-foreground">
          {original}
        </p>
      ) : null}
      {descriptor ? (
        <p className="mt-1 text-[11px] text-muted-foreground">{descriptor}</p>
      ) : meta.length > 0 ? (
        <p className="mt-1 text-[11px] text-muted-foreground">{meta.join(" · ")}</p>
      ) : null}
      {sourceUrl ? (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-1.5 inline-block text-[11px] tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
        >
          출처
        </a>
      ) : null}
    </div>
  );
}

export function ExhibitionWorksPanel({
  majorWorkArtists,
  exhibitionWorks,
}: {
  majorWorkArtists: ExhibitionArtist[];
  exhibitionWorks: ExhibitionWork[];
}) {
  const hasMajorWorks = majorWorkArtists.length > 0;
  const hasExhibitionWorks = exhibitionWorks.length > 0;

  if (!hasMajorWorks && !hasExhibitionWorks) {
    return (
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        {EXHIBITION_WORKS_UNAVAILABLE_MESSAGE}
      </p>
    );
  }

  return (
    <div className="space-y-5">
      {hasMajorWorks ? (
        <section>
          <h2 className="font-medium text-[1.1rem] leading-snug">
            작가의 주요 작품
          </h2>
          <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
            참여 작가의 대표작이에요. 이번 전시 출품작과는 다를 수 있어요.
          </p>
          {majorWorkArtists.map((artist) => (
            <div key={`major:${artist.artist_id ?? artist.artist_name}`} className="mt-4">
              {majorWorkArtists.length > 1 ? (
                <p className="mb-2 text-[13px] text-foreground/80">
                  {exhibitionArtistDisplayName(artist)}
                </p>
              ) : null}
              <ArtworkFillList
                items={toArtworkFillItems(artist.majorWorks)}
                variant="grid"
                limit={4}
                listClassName="grid grid-cols-2 gap-x-3 gap-y-5"
              />
            </div>
          ))}
        </section>
      ) : null}

      {hasExhibitionWorks ? (
        <section>
          <h2 className="font-medium text-[1.1rem] leading-snug">
            이번 전시에서 만날 수 있는 작품
          </h2>
          <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
            공식 전시 자료에서 확인된 출품작만 적었어요.
          </p>
          <ul className="mt-3 space-y-3">
            {exhibitionWorks.map((work) => (
              <li key={work.id}>
                <ExhibitionWorkRow work={work} />
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="text-[12px] leading-relaxed text-muted-foreground">
          {EXHIBITION_WORKS_UNAVAILABLE_MESSAGE}
        </p>
      )}
    </div>
  );
}

function ExhibitionWorkRow({ work }: { work: ExhibitionWork }) {
  const title = exhibitionWorkDisplayTitle(work);
  const artist = exhibitionWorkDisplayArtist(work);
  const imageUrl = exhibitionWorkImageUrl(work);
  const href = work.artwork_id ? `/artwork/${work.artwork_id}` : work.source_url;
  const imageUrls = work.artwork
    ? getArtworkImageUrls(
        { ...work.artwork, image_url: imageUrl ?? work.artwork.image_url },
        "card",
      )
    : getArtworkImageUrls({ image_url: imageUrl }, "card");

  return (
    <WorkImageRow
      title={title}
      artist={artist}
      yearText={work.year_text}
      imageUrls={imageUrls}
      href={href}
      external={!work.artwork_id}
    />
  );
}

function exhibitionWorkImageUrl(work: ExhibitionWork): string | null {
  if (work.artwork?.image_url && isUsableArtworkImageUrl(work.artwork.image_url)) {
    return work.artwork.image_url;
  }
  if (work.image_url && isUsableArtworkImageUrl(work.image_url)) {
    return work.image_url;
  }
  return null;
}

function WorkImageRow({
  title,
  artist,
  yearText,
  imageUrls,
  href,
  external,
}: {
  title: string;
  artist: string | null;
  yearText: string | null;
  imageUrls: ReturnType<typeof getArtworkImageUrls>;
  href: string;
  external: boolean;
}) {
  const body = (
    <>
      <div className="relative h-[4.25rem] w-[3.25rem] shrink-0 overflow-hidden bg-[hsl(36_22%_92%)]">
        <ArtworkImage
          imageUrls={imageUrls}
          alt=""
          sizes="52px"
          className="object-cover"
          displaySize="card"
          unavailableMode="placeholder"
          fallbackLabel={title}
        />
      </div>
      <div className="min-w-0 flex-1 py-0.5">
          <p className="line-clamp-2 break-words text-[15px] leading-snug">{title}</p>
        {artist ? (
          <p className="mt-1 text-[11px] tracking-wide text-muted-foreground">
            {artist}
          </p>
        ) : null}
        {yearText ? (
          <p className="mt-0.5 text-[11px] text-muted-foreground">{yearText}</p>
        ) : null}
      </div>
    </>
  );

  const className = "flex min-h-[4.25rem] gap-3 text-left";

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={className}
      >
        {body}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {body}
    </Link>
  );
}

function VisitPanel({ exhibition }: { exhibition: Exhibition }) {
  return (
    <div>
      <dl className="space-y-2.5 text-[13px]">
        <InfoRow label="장소" value={exhibition.venue} />
        {exhibition.address ? (
          <InfoRow label="주소" value={exhibition.address} />
        ) : exhibition.city ? (
          <InfoRow label="주소" value={exhibition.city} />
        ) : null}
        <InfoRow label="전시 기간" value={exhibitionDateRange(exhibition)} />
      </dl>
      <div className="mt-4 flex flex-col gap-2">
        {exhibition.official_url ? (
          <a
            href={exhibition.official_url}
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
          >
            {EXHIBITION_OFFICIAL_INFO_LABEL}
          </a>
        ) : null}
        {exhibition.ticket_url ? (
          <a
            href={exhibition.ticket_url}
            target="_blank"
            rel="noreferrer"
            className="btn-ghost"
          >
            티켓
          </a>
        ) : null}
      </div>
    </div>
  );
}

function ExhibitionImageUnavailableHero({
  officialUrl,
}: {
  officialUrl: string | null;
}) {
  return (
    <div className="mt-3.5 flex aspect-[5/3] w-full flex-col items-center justify-center bg-[hsl(36_22%_93%)] px-6 text-center">
      <p className="text-[11px] tracking-[0.16em] text-muted-foreground">
        {EXHIBITION_IMAGE_UNAVAILABLE_LABEL}
      </p>
      <p className="mt-3 max-w-[20rem] text-[13px] leading-relaxed text-muted-foreground">
        {EXHIBITION_IMAGE_UNAVAILABLE_DETAIL}
      </p>
      {officialUrl ? (
        <a
          href={officialUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-5 text-[13px] tracking-wide text-foreground underline decoration-border underline-offset-4 hover:text-foreground"
        >
          {EXHIBITION_OFFICIAL_INFO_LABEL}
        </a>
      ) : null}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] tracking-[0.16em] text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-0.5">{value}</dd>
    </div>
  );
}
