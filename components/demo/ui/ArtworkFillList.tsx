"use client";

// Frozen Wanted demo behavior

import { ArtworkCard } from "@/components/demo/ui/ArtworkCard";
import type { Artwork } from "@/lib/artwork";
import { cn } from "@/lib/utils";
import { useCallback, useMemo, useState, type ReactNode } from "react";

export type ArtworkFillItem = {
  artwork: Artwork;
  reason?: string | null;
};

type ArtworkFillVariant = "grid" | "rail" | "featured" | "editorial" | "compact";

type ArtworkFillListProps = {
  items: ArtworkFillItem[];
  limit?: number;
  variant?: ArtworkFillVariant;
  listClassName?: string;
  sectionClassName?: string;
  heading?: ReactNode;
  empty?: ReactNode;
  hideIfImageUnavailable?: boolean;
  showSave?: boolean;
  prefetch?: boolean;
};

export function ArtworkFillList({
  items,
  limit,
  variant = "grid",
  listClassName,
  sectionClassName,
  heading,
  empty,
  hideIfImageUnavailable = true,
  showSave = false,
  prefetch,
}: ArtworkFillListProps) {
  const [failedIds, setFailedIds] = useState<ReadonlySet<string>>(new Set());

  const markFailed = useCallback((id: string) => {
    setFailedIds((current) => {
      if (current.has(id)) {
        return current;
      }
      const next = new Set(current);
      next.add(id);
      return next;
    });
  }, []);

  const visible = useMemo(() => {
    const remaining = items.filter((item) => !failedIds.has(item.artwork.id));
    return typeof limit === "number" ? remaining.slice(0, limit) : remaining;
  }, [failedIds, items, limit]);

  if (visible.length === 0) {
    return empty ? <>{empty}</> : null;
  }

  const renderCard = (
    item: ArtworkFillItem,
    cardVariant: "grid" | "rail" | "featured" | "compact",
  ) => (
    <ArtworkCard
      key={item.artwork.id}
      artwork={item.artwork}
      variant={cardVariant}
      reason={item.reason}
      hideIfImageUnavailable={hideIfImageUnavailable}
      showSave={showSave}
      prefetch={prefetch}
      onImageUnavailable={
        hideIfImageUnavailable ? () => markFailed(item.artwork.id) : undefined
      }
    />
  );

  const body =
    variant === "editorial" ? (
      <>
        {heading}
        <EditorialArtworkLayout items={visible} renderCard={renderCard} />
      </>
    ) : (
      <>
        {heading}
        <div className={cn(listClassName)}>
          {visible.map((item) => renderCard(item, variant))}
        </div>
      </>
    );

  if (sectionClassName) {
    return <section className={sectionClassName}>{body}</section>;
  }

  return body;
}

function EditorialArtworkLayout({
  items,
  renderCard,
}: {
  items: ArtworkFillItem[];
  renderCard: (
    item: ArtworkFillItem,
    cardVariant: "grid" | "rail" | "featured" | "compact",
  ) => ReactNode;
}) {
  const featured = items[0];
  const supporting = items.slice(1);

  return (
    <div className="mt-5">
      {featured ? renderCard(featured, "featured") : null}
      {supporting.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5 px-5">
          {supporting.map((item) => renderCard(item, "grid"))}
        </div>
      ) : null}
    </div>
  );
}

export function toArtworkFillItems(artworks: Artwork[]): ArtworkFillItem[] {
  return artworks.map((artwork) => ({ artwork }));
}
