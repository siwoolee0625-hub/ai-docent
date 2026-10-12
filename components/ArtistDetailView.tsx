import { ArtistWorksSection } from "@/components/ArtistWorksSection";
import type { Artwork } from "@/lib/artwork";
import {
  artistDisplayDescriptor,
  artistDisplayMovement,
  artistDisplayNationality,
  artistLifespan,
  artistProfileDisplayName,
  artistProfileOriginalName,
  type ArtistProfile,
} from "@/lib/exhibition";
import { CuratedArtistProfileSections } from "@/components/CuratedArtistProfileSections";
import {
  curatedArtistArtStyle,
  curatedArtistLife,
  curatedArtistLifespan,
} from "@/lib/curated-artist-info";
import Link from "next/link";

export function ArtistDetailView({
  profile,
  artworks,
  includeKnowledgeWorks = false,
}: {
  profile: ArtistProfile;
  artworks: Artwork[];
  /** Normal app only: image-less works as knowledge/text, not visual cards. */
  includeKnowledgeWorks?: boolean;
}) {
  const name = artistProfileDisplayName(profile);
  const originalName = artistProfileOriginalName(profile);
  const lifespan =
    curatedArtistLifespan(profile) || artistLifespan(profile);
  const nationality = artistDisplayNationality(profile);
  const movement = artistDisplayMovement(profile);
  const descriptor = artistDisplayDescriptor(profile);
  const lifeKo = curatedArtistLife(profile);
  const artStyleKo = curatedArtistArtStyle(profile);
  const identityLine = [lifespan, nationality].filter(Boolean).join(" · ");
  const hasStructuredProfile = Boolean(lifeKo || artStyleKo);

  return (
    <article className="px-5 pb-8 pt-2">
      <header className="flex min-h-11 items-center py-1.5">
        <Link
          href="/home"
          className="app-back-control text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
      </header>

      <h1 className="type-editorial-title break-keep">
        {name}
      </h1>
      {originalName ? (
        <p className="mt-1 text-[13px] tracking-wide text-muted-foreground">
          {originalName}
        </p>
      ) : null}

      {descriptor ? (
        <p className="mt-3 text-[13px] text-muted-foreground">{descriptor}</p>
      ) : (
        <>
          {identityLine ? (
            <p className="mt-3 text-[13px] text-muted-foreground">{identityLine}</p>
          ) : null}
          {movement ? (
            <p className="mt-1 text-[13px] text-muted-foreground">{movement}</p>
          ) : null}
        </>
      )}

      {hasStructuredProfile ? (
        <section className="mt-5">
          <h2 className="text-[11px] tracking-[0.16em] text-muted-foreground">
            작가 한눈에 보기
          </h2>
          <CuratedArtistProfileSections
            className="mt-3"
            lifeKo={lifeKo}
            artStyleKo={artStyleKo}
            lifespan={descriptor ? lifespan : null}
          />
        </section>
      ) : null}

      <ArtistWorksSection
        artworks={artworks}
        includeKnowledgeWorks={includeKnowledgeWorks}
      />
    </article>
  );
}
