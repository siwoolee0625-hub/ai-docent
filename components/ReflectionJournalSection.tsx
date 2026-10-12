"use client";

import { ArtworkImage } from "@/components/ArtworkImage";
import {
  formatReflectionDate,
  REFLECTION_LOAD_ERROR,
  reflectionExcerpt,
  type ReflectionJournalItem,
} from "@/lib/artwork-reflections";
import { listUserReflections } from "@/app/reflections/actions";
import { getArtworkImageUrls } from "@/lib/artwork-image";
import { artworkImageAlt } from "@/lib/artwork";
import Link from "next/link";
import { useEffect, useState } from "react";

export function ReflectionJournalSection() {
  const [items, setItems] = useState<ReflectionJournalItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void listUserReflections()
      .then((next) => {
        if (!cancelled) {
          setItems(next);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setItems([]);
          setError(REFLECTION_LOAD_ERROR);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mt-6">
      <h2 className="font-medium text-[1.1rem] leading-snug">
        감상 기록
      </h2>

      {error ? (
        <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">
          {error}
        </p>
      ) : items === null ? (
        <div className="mt-3.5 space-y-3" aria-hidden>
          <div className="h-[4.5rem] animate-pulse bg-stone-200/35" />
          <div className="h-[4.5rem] animate-pulse bg-stone-200/35" />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-3.5">
          <p className="text-[1.05rem] leading-snug">
            아직 남긴 감상이 없어요
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            작품을 감상한 뒤 느낀 점을 기록해보세요.
          </p>
          <Link
            href="/explore"
            className="mt-2.5 inline-flex min-h-9 items-center text-sm tracking-wide text-foreground underline decoration-border underline-offset-4"
          >
            작품 탐색
          </Link>
        </div>
      ) : (
        <ul className="mt-3.5 divide-y divide-border/80">
          {items.map((item) => (
            <li key={item.reflection.id}>
              <ReflectionJournalRow item={item} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ReflectionJournalRow({ item }: { item: ReflectionJournalItem }) {
  const viewed = formatReflectionDate(item.reflection.viewed_on);
  const excerpt = reflectionExcerpt(item.reflection.reflection_text);

  return (
    <Link href={item.href} className="flex gap-3 py-3.5">
      <JournalThumb item={item} />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 break-keep text-[15px] leading-snug">
          {item.title}
        </p>
        {item.artist ? (
          <p className="mt-0.5 line-clamp-1 text-[12px] text-muted-foreground">
            {item.artist}
          </p>
        ) : null}
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-foreground/80">
          {excerpt}
        </p>
        {item.reflection.keywords.length > 0 ? (
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            {item.reflection.keywords.join(" · ")}
          </p>
        ) : null}
        {viewed ? (
          <p className="mt-1 text-[11px] tracking-wide text-muted-foreground">
            {viewed}
          </p>
        ) : null}
      </div>
    </Link>
  );
}

function JournalThumb({ item }: { item: ReflectionJournalItem }) {
  return (
    <div className="relative h-[4.5rem] w-[3.4rem] shrink-0 overflow-hidden bg-[hsl(36_22%_92%)]">
      {item.artwork ? (
        <ArtworkImage
          imageUrls={getArtworkImageUrls(item.artwork, "card")}
          alt={artworkImageAlt(item.artwork)}
          sizes="54px"
          displaySize="card"
          className="object-cover"
          fallbackLabel={item.title}
        />
      ) : item.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.imageUrl}
          alt={item.title}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="flex h-full items-center justify-center px-1 text-center text-[10px] leading-tight text-muted-foreground">
          {item.kind === "personal" ? "사진" : item.title}
        </span>
      )}
    </div>
  );
}
