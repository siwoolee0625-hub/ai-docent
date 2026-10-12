"use client";

import { ArtworkImage } from "@/components/ArtworkImage";
import {
  artworkDisplayArtist,
  artworkDisplayTitle,
  artworkOneLineIntro,
  artworkYearLabel,
  type Artwork,
} from "@/lib/artwork";
import { homeRecommendationImageUrls } from "@/lib/artwork-image";
import { homeSpotlightTitle } from "@/lib/home-spotlight-title";
import Link from "next/link";
import { useMemo, useRef } from "react";

export function HomeSpotlightCard({
  artwork,
  eyebrow = "오늘의 작품",
  onImageFailed,
}: {
  artwork: Artwork;
  eyebrow?: string;
  onImageFailed?: () => void;
}) {
  const title = homeSpotlightTitle(artwork);
  const intro = artworkOneLineIntro(artwork);
  const year = artworkYearLabel(artwork);
  const artist = artworkDisplayArtist(artwork);
  const imageUrls = useMemo(
    () => homeRecommendationImageUrls(artwork),
    [artwork],
  );
  const notifiedRef = useRef(false);

  function handleImageFailed() {
    if (!onImageFailed || notifiedRef.current) {
      return;
    }
    notifiedRef.current = true;
    onImageFailed();
  }

  return (
    <Link
      href={`/artwork/${artwork.id}`}
      prefetch
      className="museum-card flex h-[220px] overflow-hidden"
    >
      <div className="relative h-full w-[48%] min-w-[9.25rem] max-w-[12rem] shrink-0 self-stretch overflow-hidden bg-[hsl(36_22%_92%)]">
        <ArtworkImage
          key={`${artwork.id}:${artwork.image_url ?? ""}`}
          imageUrls={imageUrls}
          fallbackLabel={title}
          alt={artist === "작가 미상" ? title : `${title}, ${artist}`}
          sizes="192px"
          className="object-contain"
          priority
          displaySize="card"
          unavailableMode={onImageFailed ? "quiet" : "placeholder"}
          onUnavailable={onImageFailed ? handleImageFailed : undefined}
          debugArtwork={{
            id: artwork.id,
            title: artworkDisplayTitle(artwork),
            source: artwork.external_source,
          }}
        />
      </div>
      <div className="flex h-full min-w-0 flex-1 flex-col px-3.5 py-3">
        <div className="min-h-0 flex-1 overflow-hidden">
          <p className="text-[10px] tracking-[0.18em] text-muted-foreground">
            {eyebrow}
          </p>
          <h2 className="mt-1 line-clamp-3 break-keep font-serif text-[17px] font-medium leading-[1.35] text-foreground">
            {title}
          </h2>
          <p className="mt-1 line-clamp-1 text-[12px] tracking-wide text-muted-foreground">
            {artist}
            {year ? ` · ${year}` : ""}
          </p>
          {intro ? (
            <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-foreground/70">
              {intro}
            </p>
          ) : null}
        </div>
        <span className="shrink-0 pt-2 text-[11px] tracking-wide text-foreground/75">
          도슨트 보기
        </span>
      </div>
    </Link>
  );
}
