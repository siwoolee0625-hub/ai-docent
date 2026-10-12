import {
  artworkDisplayArtist,
  artworkDisplayPeriod,
  artworkDisplayTitle,
  artworkMuseumName,
  artworkYearLabel,
  type Artwork,
} from "@/lib/artwork";
import {
  ARTWORK_IMAGE_UNAVAILABLE_DETAIL,
  ARTWORK_IMAGE_UNAVAILABLE_LABEL,
} from "@/lib/korean-discovery-images";
import Link from "next/link";
import type { ReactNode } from "react";

/**
  * Compact knowledge/text rows for image-restricted artworks.
    * Shared by Explore and the normal artist detail page.
      */
export function ArtworkKnowledgeList({
  notice,
  artworks,
  heading,
  className,
}: {
  notice?: string | null;
  artworks: readonly Artwork[];
  heading?: ReactNode;
  className?: string;
}) {
  if (artworks.length === 0) {
    return null;
  }

  return (
    <section aria-label="작품 정보" className={className}>
      {heading}
      {notice ? (
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          {notice}
        </p>
      ) : null}
      <ul className="mt-4 divide-y divide-border/70 border-y border-border/70">
        {artworks.map((artwork) => {
          const year = artworkYearLabel(artwork);
          const period = artworkDisplayPeriod(artwork);
          const museum = artworkMuseumName(artwork);
          const when = [year, period && period !== year ? period : null]
            .filter(Boolean)
            .join(" · ");
          return (
            <li key={artwork.id}>
              <Link
                href={`/artwork/${artwork.id}`}
                prefetch
                className="block py-3.5"
              >
                <p className="text-[11px] tracking-[0.14em] text-muted-foreground">
                  {ARTWORK_IMAGE_UNAVAILABLE_LABEL}
                </p>
                <p className="mt-1.5 break-keep text-[15px] leading-snug">
                  {artworkDisplayTitle(artwork)}
                </p>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  {artworkDisplayArtist(artwork)}
                  {when ? ` · ${when}` : ""}
                  {museum ? ` · ${museum}` : ""}
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                  {ARTWORK_IMAGE_UNAVAILABLE_DETAIL}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
