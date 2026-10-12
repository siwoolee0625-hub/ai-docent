"use client";

import { ArtworkFillList } from "@/components/ArtworkFillList";
import { ArtworkKnowledgeList } from "@/components/ArtworkKnowledgeList";
import type { Artwork } from "@/lib/artwork";
import { toArtworkFillItems } from "@/lib/artwork-fill-items";
import { ARTIST_CATALOG_WORKS_INITIAL } from "@/lib/artwork-related";
import { partitionArtistCatalogWorks } from "@/lib/korean-discovery-images";
import { useState } from "react";

export function ArtistWorksSection({
  artworks,
  includeKnowledgeWorks = false,
}: {
  artworks: Artwork[];
  /**
   * Normal artist page: Explore-aligned visual/knowledge split.
   * Demo keeps the previous hide-unavailable visual-only path.
   */
  includeKnowledgeWorks?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  if (artworks.length === 0) {
    return null;
  }

  if (!includeKnowledgeWorks) {
    return (
      <DemoArtistWorksGrid artworks={artworks} expanded={expanded} onExpand={() => setExpanded(true)} />
    );
  }

  const { visualWorks, knowledgeWorks } = partitionArtistCatalogWorks(artworks);
  if (visualWorks.length === 0 && knowledgeWorks.length === 0) {
    return null;
  }

  const hasMore = visualWorks.length > ARTIST_CATALOG_WORKS_INITIAL;

  return (
    <>
      {visualWorks.length > 0 ? (
        <section className="mt-8 border-t border-border/80 pt-6">
          <ArtworkFillList
            items={toArtworkFillItems(visualWorks)}
            limit={expanded ? undefined : ARTIST_CATALOG_WORKS_INITIAL}
            variant="grid"
            prefetch
            heading={
              <h2 className="font-medium text-[1.1rem] leading-snug">
                작품
              </h2>
            }
            listClassName="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-5"
            hideIfImageUnavailable
          />
          {hasMore && !expanded ? (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="btn-secondary max-w-[12rem]"
              >
                더 보기
              </button>
            </div>
          ) : null}
        </section>
      ) : null}
      {knowledgeWorks.length > 0 ? (
        <ArtworkKnowledgeList
          className={
            visualWorks.length > 0
              ? "mt-8"
              : "mt-8 border-t border-border/80 pt-6"
          }
          heading={
            <h2 className="font-medium text-[1.1rem] leading-snug">
              작품 정보
            </h2>
          }
          artworks={knowledgeWorks}
        />
      ) : null}
    </>
  );
}

function DemoArtistWorksGrid({
  artworks,
  expanded,
  onExpand,
}: {
  artworks: Artwork[];
  expanded: boolean;
  onExpand: () => void;
}) {
  const hasMore = artworks.length > ARTIST_CATALOG_WORKS_INITIAL;

  return (
    <section className="mt-8 border-t border-border/80 pt-6">
      <ArtworkFillList
        items={toArtworkFillItems(artworks)}
        limit={expanded ? undefined : ARTIST_CATALOG_WORKS_INITIAL}
        variant="grid"
        prefetch
        heading={
          <h2 className="font-medium text-[1.1rem] leading-snug">
            작품
          </h2>
        }
        listClassName="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-5"
        hideIfImageUnavailable
      />
      {hasMore && !expanded ? (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={onExpand}
            className="btn-secondary max-w-[12rem]"
          >
            더 보기
          </button>
        </div>
      ) : null}
    </section>
  );
}
