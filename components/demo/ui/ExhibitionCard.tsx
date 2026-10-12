"use client";

// Frozen Wanted demo behavior

import { ArtworkImageTypographyFallback } from "@/components/demo/ui/ArtworkImage";
import {
  exhibitionDateRange,
  exhibitionHasReusableImage,
  exhibitionVenueLine,
  type Exhibition,
} from "@/lib/exhibition";
import Link from "next/link";
import { useState } from "react";

type ExhibitionCardProps = {
  exhibition: Exhibition;
  reason?: string | null;
};

export function ExhibitionCard({ exhibition, reason }: ExhibitionCardProps) {
  return <CompactExhibitionCard exhibition={exhibition} reason={reason} />;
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
}: ExhibitionCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const reusableImage = exhibitionHasReusableImage(exhibition);
  const imageUrl =
    !imageFailed && reusableImage ? exhibition.image_url : null;

  return (
    <Link
      href={`/exhibitions/${exhibition.id}`}
      className="museum-card group flex min-h-[5.25rem] overflow-hidden"
    >
      {reusableImage ? (
        <div className="relative w-[4.5rem] shrink-0 self-stretch overflow-hidden bg-[hsl(36_22%_92%)]">
          {imageUrl ? (
            <>
              {/* Official reusable URL only. Copyrighted museum posters stay omitted. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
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
            <ArtworkImageTypographyFallback
              label={exhibition.title}
              compact
            />
          )}
        </div>
      ) : (
        <div
          className="w-[3px] shrink-0 self-stretch bg-foreground/12"
          aria-hidden
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col justify-center px-3.5 py-2.5">
        <p className="line-clamp-2 break-keep font-serif text-[0.98rem] leading-snug text-foreground">
          {exhibition.title}
        </p>
        <p className="mt-1 truncate text-[11px] tracking-wide text-muted-foreground">
          {exhibitionVenueLine(exhibition)}
        </p>
        <p className="mt-0.5 truncate text-[11px] tracking-wide text-muted-foreground">
          {exhibitionDateRange(exhibition)}
        </p>
        {reason ? (
          <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-foreground/70">
            {reason}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
