/**
  * Structured curated artist sections for detail surfaces (artist page, artwork 작가 tab).
    * Explore/list cards must stay compact — do not use this on cards.
      */

export function CuratedArtistProfileSections({
  lifeKo,
  artStyleKo,
  lifespan,
  className = "",
}: {
  lifeKo: string | null | undefined;
  artStyleKo: string | null | undefined;
  /** Shown under descriptor when present (e.g. 1913–1974). */
  lifespan?: string | null;
  className?: string;
}) {
  const life = lifeKo?.trim() || null;
  const artStyle = artStyleKo?.trim() || null;
  const years = lifespan?.trim() || null;

  if (!life && !artStyle && !years) {
    return null;
  }

  return (
    <div className={className}>
      {years ? (
        <p className="text-[12px] tabular-nums text-muted-foreground">{years}</p>
      ) : null}

      {life ? (
        <section className={years ? "mt-4" : "mt-0"}>
          <h3 className="text-[12px] tracking-wide text-foreground">
            생애
          </h3>
          <p className="mt-2 break-keep text-[13px] leading-[1.7] text-foreground/85">
            {life}
          </p>
        </section>
      ) : null}

      {artStyle ? (
        <section className={life || years ? "mt-5" : "mt-0"}>
          <h3 className="text-[12px] tracking-wide text-foreground">
            작품 특징
          </h3>
          <p className="mt-2 break-keep text-[13px] leading-[1.7] text-foreground/85">
            {artStyle}
          </p>
        </section>
      ) : null}
    </div>
  );
}
