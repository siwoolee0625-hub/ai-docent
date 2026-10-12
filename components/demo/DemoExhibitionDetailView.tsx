"use client";

// FROZEN WANTED DEMO — do not modify unless explicitly requested

import { ArtworkFillList, toArtworkFillItems } from "@/components/demo/ui/ArtworkFillList";
import { ArtworkImage, ArtworkImageTypographyFallback } from "@/components/demo/ui/ArtworkImage";
import { EditorialTabs } from "@/components/EditorialTabs";
import {
  artistDisplayBio,
  artistDisplayMovement,
  artistDisplayNationality,
  artistLifespan,
  exhibitionArtistDisplayName,
  exhibitionArtistOriginalName,
  exhibitionDateRange,
  exhibitionDisplayDescription,
  exhibitionHasReusableImage,
  exhibitionVenueLine,
  exhibitionWorkDisplayArtist,
  exhibitionWorkDisplayTitle,
  EXHIBITION_WORKS_UNAVAILABLE_MESSAGE,
  type Exhibition,
  type ExhibitionArtist,
  type ExhibitionWork,
} from "@/lib/exhibition";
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
}: {
  exhibition: Exhibition;
  reason?: ReactNode;
  artistsPanel: ReactNode;
  worksPanel: ReactNode;
}) {
  const [tab, setTab] = useState<DetailTab>("intro");
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const status = exhibitionStatus(exhibition);
  const reusable = exhibitionHasReusableImage(exhibition);
  const imageUrl =
    !imageFailed && reusable ? exhibition.image_url : null;
  const description = exhibitionDisplayDescription(exhibition);
  const sourceUrl =
    exhibition.description_source_url?.trim() ||
    exhibition.official_url?.trim() ||
    null;

  return (
    <article className="px-5 pb-4 pt-2">
      <header className="flex min-h-11 items-center py-1.5">
        <Link
          href="/exhibitions"
          className="text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
      </header>

      {reusable ? (
        <div className="relative mb-3.5 aspect-[5/3] overflow-hidden bg-[hsl(36_22%_92%)]">
          {imageUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={exhibition.title}
                width={720}
                height={420}
                loading="eager"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-contain ${imageLoaded ? "opacity-100" : "opacity-0"}`}
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageFailed(true)}
              />
            </>
          ) : (
            <ArtworkImageTypographyFallback label={exhibition.title} />
          )}
        </div>
      ) : null}

      <p className="text-[11px] tracking-[0.18em] text-muted-foreground">
        {exhibitionStatusLabel(status)}
      </p>
      <h1 className="mt-1 break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
        {exhibition.title}
      </h1>
      <p className="mt-1.5 text-[13px]">{exhibitionVenueLine(exhibition)}</p>
      <p className="mt-0.5 text-[13px] text-muted-foreground">
        {exhibitionDateRange(exhibition)}
      </p>
      {reason}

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
        {tab === "intro" ? (
          <IntroPanel description={description} sourceUrl={sourceUrl} />
        ) : null}
        <div hidden={tab !== "artists"}>{artistsPanel}</div>
        <div hidden={tab !== "works"}>{worksPanel}</div>
        {tab === "visit" ? <VisitPanel exhibition={exhibition} /> : null}
      </div>
    </article>
  );
}

function IntroPanel({
  description,
  sourceUrl,
}: {
  description: string | null;
  sourceUrl: string | null;
}) {
  if (!description) {
    return (
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        공식 소개문은 확인되지 않았어요.
      </p>
    );
  }

  return (
    <div>
      <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-foreground/85">
        {description}
      </p>
      {sourceUrl ? (
        <a
          href={sourceUrl}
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

export function ExhibitionArtistsPanel({ artists }: { artists: ExhibitionArtist[] }) {
  if (artists.length === 0) {
    return (
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        이 전시의 참여 작가 목록은 공식 자료에 없어 적지 않았어요.
      </p>
    );
  }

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

function ArtistBlock({ artist }: { artist: ExhibitionArtist }) {
  const profile = artist.profile;
  const display = exhibitionArtistDisplayName(artist);
  const original = exhibitionArtistOriginalName(artist);

  if (!profile) {
    return (
      <div>
        <p className="font-serif text-[1.05rem] leading-snug">{display}</p>
        {original ? (
          <p className="mt-0.5 text-[11px] tracking-wide text-muted-foreground">
            {original}
          </p>
        ) : null}
      </div>
    );
  }

  const lifespan = artistLifespan(profile);
  const meta = [
    lifespan,
    artistDisplayNationality(profile),
    artistDisplayMovement(profile),
  ].filter(Boolean);
  const bio = artistDisplayBio(profile);
  const sourceUrl = profile.source_url?.trim() || null;

  return (
    <div>
      <p className="font-serif text-[1.05rem] leading-snug">{display}</p>
      {original ? (
        <p className="mt-0.5 text-[11px] tracking-wide text-muted-foreground">
          {original}
        </p>
      ) : null}
      {meta.length > 0 ? (
        <p className="mt-1 text-[11px] text-muted-foreground">{meta.join(" · ")}</p>
      ) : null}
      {bio ? (
        <p className="mt-2 line-clamp-4 text-[13px] leading-relaxed text-foreground/85">
          {bio}
        </p>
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
  return (
    <div className="space-y-5">
      {majorWorkArtists.length > 0 ? (
        <section>
          <h2 className="font-serif text-[1.1rem] leading-snug">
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
                hideIfImageUnavailable={false}
                listClassName="grid grid-cols-2 gap-x-3 gap-y-5"
              />
            </div>
          ))}
        </section>
      ) : null}

      <section>
        <h2 className="font-serif text-[1.1rem] leading-snug">
          이번 전시에서 만날 수 있는 작품
        </h2>
        {exhibitionWorks.length > 0 ? (
          <>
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
          </>
        ) : (
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            {EXHIBITION_WORKS_UNAVAILABLE_MESSAGE}
          </p>
        )}
      </section>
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
        <p className="line-clamp-2 break-words font-serif text-[15px] leading-snug">{title}</p>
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
            공식 페이지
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
