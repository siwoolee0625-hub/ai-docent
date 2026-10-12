import type { ExploreArtistSearchItem } from "@/lib/explore-search";
import Link from "next/link";

export function ExploreArtistSearchResults({
  artists,
}: {
  artists: readonly ExploreArtistSearchItem[];
}) {
  if (artists.length === 0) {
    return null;
  }

  return (
    <section aria-label="작가">
      <p className="text-[13px] text-muted-foreground">작가</p>
      <ul className="mt-1">
        {artists.map((artist) => {
          const identity = [artist.lifespan, artist.nationality]
            .filter(Boolean)
            .join(" · ");

          return (
            <li key={artist.id}>
              <Link
                href={`/artist/${artist.id}`}
                className="block py-2.5"
                prefetch={false}
              >
                <p className="text-sm text-foreground">{artist.displayName}</p>
                {artist.originalName ? (
                  <p className="mt-0.5 text-[13px] tracking-wide text-muted-foreground">
                    {artist.originalName}
                  </p>
                ) : null}
                {identity ? (
                  <p className="mt-1 text-[12px] text-muted-foreground">{identity}</p>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
