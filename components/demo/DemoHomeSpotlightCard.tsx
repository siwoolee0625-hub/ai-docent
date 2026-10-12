"use client";

// FROZEN WANTED DEMO — do not modify unless explicitly requested

import { ArtworkImage } from "@/components/demo/ui/ArtworkImage";
import {
  artworkDisplayArtist,
  artworkDisplayTitle,
  artworkImageAlt,
  artworkOneLineIntro,
  artworkYearLabel,
  type Artwork,
} from "@/lib/artwork";
import { getArtworkImageUrls } from "@/lib/artwork-image";
import Link from "next/link";

export function HomeSpotlightCard({ artwork }: { artwork: Artwork }) {
  const intro = artworkOneLineIntro(artwork);
  const year = artworkYearLabel(artwork);
  const artist = artworkDisplayArtist(artwork);

  return (
    <Link
      href={`/artwork/${artwork.id}`}
      prefetch
      className="museum-card group flex min-h-[9.25rem] overflow-hidden"
    >
      <div className="relative min-h-[9.25rem] w-[38%] min-w-[7.25rem] max-w-[9.25rem] shrink-0 self-stretch overflow-hidden bg-[hsl(36_22%_92%)]">
        <ArtworkImage
          key={`${artwork.id}:${artwork.image_url ?? ""}`}
          imageUrls={getArtworkImageUrls(artwork, "card")}
          fallbackLabel={artworkDisplayTitle(artwork)}
          alt={artworkImageAlt(artwork)}
          sizes="168px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          priority
          displaySize="card"
          debugArtwork={{
            id: artwork.id,
            title: artworkDisplayTitle(artwork),
            source: artwork.external_source,
          }}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between px-3.5 py-3">
        <div>
          <p className="text-[10px] tracking-[0.18em] text-muted-foreground">
            오늘의 작품
          </p>
          <h2 className="mt-1.5 line-clamp-3 break-keep font-serif text-[1.15rem] leading-snug tracking-tight text-foreground">
            {artworkDisplayTitle(artwork)}
          </h2>
          <p className="mt-1 truncate text-[12px] tracking-wide text-muted-foreground">
            {artist}
            {year ? ` · ${year}` : ""}
          </p>
          {intro ? (
            <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-foreground/70">
              {intro}
            </p>
          ) : null}
        </div>
        <span className="mt-3 text-[11px] tracking-wide text-foreground/75">
          도슨트 보기
        </span>
      </div>
    </Link>
  );
}
