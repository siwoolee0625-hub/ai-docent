"use client";

import { ArtworkImage } from "@/components/ArtworkImage";
import { SaveButton } from "@/components/SaveButton";
import {
  artworkDisplayArtist,
  artworkDisplayTitle,
  artworkImageAlt,
  artworkMetaLine,
  artworkMuseumName,
  artworkYearLabel,
  type Artwork,
} from "@/lib/artwork";
import { artworkHasUsableImage } from "@/lib/artwork-discovery";
import {
  getArtworkImageUrls,
  homeRecommendationImageUrls,
  type ArtworkImageUrlSet,
} from "@/lib/artwork-image";
import { artistDescriptorLine } from "@/lib/artist-descriptor";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useEffect, useMemo, useState, type MouseEvent } from "react";

type ArtworkCardProps = {
  artwork: Artwork;
  variant?: "grid" | "rail" | "featured" | "compact";
  reason?: string | null;
  hideIfImageUnavailable?: boolean;
  onImageUnavailable?: () => void;
  showSave?: boolean;
  prefetch?: boolean;
  imagePriority?: boolean;
  /** Home 작품 추천 only. Other surfaces keep the default candidate order. */
  homeRecommendation?: boolean;
};

export function ArtworkCard({
  artwork,
  variant = "grid",
  reason,
  hideIfImageUnavailable = false,
  onImageUnavailable,
  showSave = false,
  prefetch,
  imagePriority = false,
  homeRecommendation = false,
}: ArtworkCardProps) {
  const isFeatured = variant === "featured";
  const isRail = variant === "rail";
  const isCompact = variant === "compact";
  const imageUrls = useMemo(() => {
    if (!artworkHasUsableImage(artwork)) {
      return EMPTY_ARTWORK_IMAGE_URLS;
    }
    if (homeRecommendation) {
      return homeRecommendationImageUrls(artwork);
    }
    return getArtworkImageUrls(artwork, isFeatured ? "hero" : "card");
  }, [artwork, homeRecommendation, isFeatured]);
  const hasDisplayImage = imageUrls.candidates.length > 0;
  const [imageUnavailable, setImageUnavailable] = useState(!hasDisplayImage);
  const meta = artworkMetaLine(artwork);
  const year = artworkYearLabel(artwork);
  const museum = artworkMuseumName(artwork);
  const artistDescriptor = artistDescriptorLine(artwork);
  const showMuseum = !isRail && !isCompact && Boolean(museum);

  useEffect(() => {
    setImageUnavailable(!hasDisplayImage);
  }, [hasDisplayImage]);

  useEffect(() => {
    if (imageUnavailable) {
      onImageUnavailable?.();
    }
  }, [imageUnavailable, onImageUnavailable]);

  if (hideIfImageUnavailable && imageUnavailable) {
    return null;
  }

  return (
    <Link
      href={`/artwork/${artwork.id}`}
      prefetch={prefetch ?? (isFeatured ? undefined : false)}
      className={cn(
        "group block min-w-0 text-left",
        isRail && "w-[148px] shrink-0",
        isCompact && "w-[136px] shrink-0",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-[hsl(36_22%_92%)]",
          isFeatured && "aspect-[4/5]",
          (isRail || isCompact || variant === "grid") && "aspect-[3/4]",
        )}
      >
        <ArtworkImage
          key={`${artwork.id}:${artwork.image_url ?? ""}`}
          imageUrls={imageUrls}
          fallbackLabel={artworkDisplayTitle(artwork)}
          alt={artworkImageAlt(artwork)}
          sizes={
            isFeatured
              ? "(max-width: 480px) 100vw, 480px"
              : isCompact
                ? "136px"
                : isRail
                  ? "148px"
                  : "(max-width: 480px) 50vw, 240px"
          }
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          priority={isFeatured || imagePriority}
          displaySize={isFeatured ? "hero" : "card"}
          unavailableMode={hideIfImageUnavailable ? "quiet" : "placeholder"}
          debugArtwork={{
            id: artwork.id,
            title: artworkDisplayTitle(artwork),
            source: artwork.external_source,
          }}
          onUnavailable={() => setImageUnavailable(true)}
        />
        {showSave ? (
          <div
            className="absolute right-1.5 top-1.5 z-10"
            onClick={stopCardNavigation}
          >
            <SaveButton artworkId={artwork.id} size="compact" />
          </div>
        ) : null}
      </div>
      <div className={cn("pt-2.5", isFeatured && "pt-3", isCompact && "pt-2")}>
        <p
          className={cn(
            "break-keep leading-snug text-foreground",
            isFeatured
              ? "font-serif text-[1.375rem] font-medium leading-snug"
              : isCompact
                ? "font-serif text-[13px] leading-snug"
                : "font-serif text-[15px] leading-snug",
            "line-clamp-2",
          )}
        >
          {artworkDisplayTitle(artwork)}
        </p>
        <p className="mt-1 truncate text-[12px] tracking-wide text-muted-foreground">
          {artworkDisplayArtist(artwork)}
          {isCompact && year ? ` · ${year}` : ""}
        </p>
        {!isCompact && artistDescriptor ? (
          <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
            {artistDescriptor}
          </p>
        ) : null}
        {!isCompact && !artistDescriptor && (meta || showMuseum) ? (
          <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
            {[meta, showMuseum ? museum : null].filter(Boolean).join(" · ")}
          </p>
        ) : null}
        {!isCompact && artistDescriptor && (year || showMuseum) ? (
          <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
            {[year, showMuseum ? museum : null].filter(Boolean).join(" · ")}
          </p>
        ) : null}
        {reason ? (
          <p
            className={cn(
              "mt-1.5 line-clamp-2 leading-relaxed text-muted-foreground",
              isCompact ? "text-[11px]" : "text-[12px]",
            )}
          >
            {reason}
          </p>
        ) : null}
      </div>
    </Link>
  );
}

const EMPTY_ARTWORK_IMAGE_URLS: ArtworkImageUrlSet = {
  primary: null,
  commons: null,
  lqip: null,
  candidates: [],
};

function stopCardNavigation(event: MouseEvent<HTMLDivElement>) {
  event.preventDefault();
  event.stopPropagation();
}
