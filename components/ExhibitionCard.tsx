"use client";

import { ExhibitionSaveButton } from "@/components/ExhibitionSaveButton";
import {
  EXHIBITION_IMAGE_UNAVAILABLE_CARD_DETAIL,
  EXHIBITION_IMAGE_UNAVAILABLE_LABEL,
  exhibitionArtistLine,
  exhibitionDateRange,
  exhibitionPosterUrl,
  exhibitionVenueLine,
  type ExhibitionCardModel,
} from "@/lib/exhibition";
import Link from "next/link";
import { useState } from "react";

type ExhibitionCardProps = {
  exhibition: ExhibitionCardModel;
  reason?: string | null;
  statusLabel?: string | null;
};

export function ExhibitionCard({
  exhibition,
  reason,
  statusLabel,
}: ExhibitionCardProps) {
  return (
    <CompactExhibitionCard
      exhibition={exhibition}
      reason={reason}
      statusLabel={statusLabel}
    />
  );
}

export function ExhibitionHomeCard({
  exhibition,
  reason,
}: ExhibitionCardProps) {
  return <CompactExhibitionCard exhibition={exhibition} reason={reason} />;
}

function CompactExhibitionCard({
  exhibition,
  reason,
  statusLabel,
}: ExhibitionCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const reusablePosterUrl = exhibitionPosterUrl(exhibition);
  const posterUrl = !imageFailed ? reusablePosterUrl : null;
  const showReusablePoster = Boolean(reusablePosterUrl) && !imageFailed;
  const artistLine = exhibitionArtistLine(exhibition);

  return (
    <div className="group flex min-h-[5.25rem] overflow-hidden border-b border-border">
      <Link
        href={`/exhibitions/${exhibition.id}`}
        className="flex min-w-0 flex-1 overflow-hidden"
      >
        <div className="relative w-[4.5rem] shrink-0 self-stretch overflow-hidden bg-[hsl(36_22%_93%)]">
          {showReusablePoster && posterUrl ? (
            <>
              {/* Official reusable URL only. Copyrighted museum posters stay omitted. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={posterUrl}
                alt=""
                width={72}
                height={84}
                loading="lazy"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${imageLoaded ? "opacity-100" : "opacity-0"}`}
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageFailed(true)}
              />
            </>
          ) : (
            <ExhibitionImageUnavailableThumb />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center px-3.5 py-2.5">
          <p className="line-clamp-2 break-keep font-serif text-[15px] leading-snug text-foreground">
            {exhibition.title}
          </p>
          <p className="mt-1 truncate text-[11px] tracking-wide text-muted-foreground">
            {exhibitionVenueLine(exhibition)}
          </p>
          <p className="mt-0.5 truncate text-[11px] tracking-wide text-muted-foreground">
            {exhibitionDateRange(exhibition)}
          </p>
          {statusLabel ? (
            <p className="mt-0.5 truncate text-[11px] tracking-wide text-foreground/55">
              {statusLabel}
            </p>
          ) : null}
          {artistLine ? (
            <p className="mt-0.5 truncate text-[11px] tracking-wide text-muted-foreground">
              {artistLine}
            </p>
          ) : null}
          {reason ? (
            <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-foreground/70">
              {reason}
            </p>
          ) : null}
        </div>
      </Link>
      <div className="flex shrink-0 items-start pt-1.5 pr-1">
        <ExhibitionSaveButton exhibitionId={exhibition.id} />
      </div>
    </div>
  );
}

function ExhibitionImageUnavailableThumb() {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center px-1.5 text-center"
      aria-label={EXHIBITION_IMAGE_UNAVAILABLE_LABEL}
    >
      <p className="text-[9px] leading-tight tracking-wide text-muted-foreground">
        {EXHIBITION_IMAGE_UNAVAILABLE_LABEL}
      </p>
      <p className="mt-1 text-[8px] leading-snug text-muted-foreground/80">
        {EXHIBITION_IMAGE_UNAVAILABLE_CARD_DETAIL}
      </p>
    </div>
  );
}
