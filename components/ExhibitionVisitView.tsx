"use client";

import { ArtworkImage } from "@/components/ArtworkImage";
import { ArtworkReflectionSection } from "@/components/ArtworkReflectionSection";
import {
  addArtworkToVisitAction,
  endExhibitionVisitAction,
} from "@/app/visits/actions";
import { getArtworkImageUrls } from "@/lib/artwork-image";
import {
  EXHIBITION_VISIT_END_CONFIRM,
  EXHIBITION_VISIT_ERROR,
  EXHIBITION_VISIT_LOAD_ERROR,
  formatVisitDate,
  isActiveVisit,
  type ExhibitionVisitDetail,
  type VisitItemView,
} from "@/lib/exhibition-visits";
import {
  clearStoredActiveVisit,
  scanHrefForVisit,
  writeStoredActiveVisit,
} from "@/lib/visit-context";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function ExhibitionVisitView({
  detail,
  backHref,
}: {
  detail: ExhibitionVisitDetail;
  backHref: string;
}) {
  const active = isActiveVisit(detail.visit);
  const title = detail.exhibition?.title ?? "전시";
  const venue = detail.exhibition
    ? [detail.exhibition.venue, detail.exhibition.city]
        .filter((value, index, all) => value && all.indexOf(value) === index)
        .join(" · ")
    : null;
  const visitDate = formatVisitDate(detail.visit.started_at);

  useEffect(() => {
    if (active) {
      writeStoredActiveVisit({
        visitId: detail.visit.id,
        exhibitionId: detail.visit.exhibition_id,
      });
      return;
    }
    clearStoredActiveVisit(detail.visit.id);
  }, [active, detail.visit.exhibition_id, detail.visit.id]);

  return (
    <div className="page-screen">
      <header className="flex min-h-11 items-center py-1.5">
        <Link
          href={backHref}
          className="app-back-control text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
      </header>

      {active ? (
        <ActiveVisitBody
          detail={detail}
          title={title}
          venue={venue}
          visitDate={visitDate}
        />
      ) : (
        <VisitSummaryBody
          detail={detail}
          title={title}
          venue={venue}
          visitDate={visitDate}
        />
      )}
    </div>
  );
}

function ActiveVisitBody({
  detail,
  title,
  venue,
  visitDate,
}: {
  detail: ExhibitionVisitDetail;
  title: string;
  venue: string | null;
  visitDate: string;
}) {
  return (
    <>
      <p className="text-[11px] tracking-[0.18em] text-muted-foreground">
        관람 중
      </p>
      <h1 className="mt-1 type-editorial-title break-keep">
        {title}
      </h1>
      {venue ? (
        <p className="mt-1.5 text-[13px] text-muted-foreground">{venue}</p>
      ) : null}
      <p className="mt-0.5 text-[13px] text-muted-foreground">{visitDate}</p>
      <p className="mt-3 font-medium text-[1.15rem] leading-snug">
        본 작품 {detail.artworkCount}
      </p>

      <Link
        href={scanHrefForVisit(detail.visit.id)}
        className="btn-primary mt-5"
      >
        작품 찾기
      </Link>

      <section className="mt-8">
      <h2 className="font-medium text-[1.1rem] leading-snug">오늘 본 작품</h2>
        {detail.items.length === 0 ? (
          <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
            전시장에서 만난 작품을 찾아 기록해 보세요.
          </p>
        ) : (
          <VisitItemList items={detail.items} />
        )}
      </section>

      <EndVisitButton visitId={detail.visit.id} />
    </>
  );
}

function VisitSummaryBody({
  detail,
  title,
  venue,
  visitDate,
}: {
  detail: ExhibitionVisitDetail;
  title: string;
  venue: string | null;
  visitDate: string;
}) {
  return (
    <>
      <p className="text-[11px] tracking-[0.18em] text-muted-foreground">
        오늘의 관람
      </p>
      <h1 className="mt-1 type-editorial-title break-keep">
        {title}
      </h1>
      {venue ? (
        <p className="mt-1.5 text-[13px] text-muted-foreground">{venue}</p>
      ) : null}
      <p className="mt-0.5 text-[13px] text-muted-foreground">{visitDate}</p>
      <p className="mt-3 text-[13px] leading-relaxed text-foreground/85">
        본 작품 {detail.artworkCount}개
        {` · 감상 ${detail.reflectionCount}개`}
        {detail.savedCount != null ? ` · 저장한 작품 ${detail.savedCount}개` : ""}
      </p>

      <section className="mt-8">
        {detail.items.length === 0 ? (
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            이 관람에 남긴 작품이 없어요.
          </p>
        ) : (
          <VisitItemList items={detail.items} />
        )}
      </section>
    </>
  );
}

function VisitItemList({
  items,
}: {
  items: VisitItemView[];
}) {
  return (
    <ul className="mt-3.5 divide-y divide-border/70 border-y border-border/70">
      {items.map((item) => (
        <li key={item.id} className="py-3">
          <VisitItemRow item={item} />
        </li>
      ))}
    </ul>
  );
}

function VisitItemRow({
  item,
}: {
  item: VisitItemView;
}) {
  const [openReflection, setOpenReflection] = useState(false);
  const imageUrls = getArtworkImageUrls(
    item.artwork ?? { image_url: item.imageUrl },
    "card",
  );
  const body = (
    <>
      <div className="relative h-[4.25rem] w-[3.25rem] shrink-0 overflow-hidden bg-[hsl(36_22%_92%)]">
        {item.kind === "personal" && item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <ArtworkImage
            imageUrls={imageUrls}
            alt=""
            sizes="52px"
            className="object-cover"
            displaySize="card"
            unavailableMode="placeholder"
            fallbackLabel={item.title}
          />
        )}
      </div>
      <div className="min-w-0 flex-1 py-0.5">
        <p className="line-clamp-2 break-words text-[15px] leading-snug">
          {item.title}
        </p>
        {item.artist ? (
          <p className="mt-1 text-[11px] tracking-wide text-muted-foreground">
            {item.artist}
          </p>
        ) : null}
        {item.hasReflection ? (
          <p className="mt-1 text-[11px] tracking-wide text-muted-foreground">
            감상 기록 있음
          </p>
        ) : null}
      </div>
    </>
  );

  return (
    <div>
      {item.href ? (
        <Link href={item.href} className="flex min-h-[4.25rem] gap-3 text-left">
          {body}
        </Link>
      ) : (
        <div className="flex min-h-[4.25rem] gap-3 text-left">{body}</div>
      )}
      <button
        type="button"
        onClick={() => setOpenReflection((current) => !current)}
        className="mt-2 text-[12px] tracking-wide text-foreground/80 underline decoration-border underline-offset-4"
      >
        {openReflection ? "감상 닫기" : "감상 남기기"}
      </button>
      {openReflection ? (
        <ArtworkReflectionSection
          artworkId={item.artworkId}
          personalArtworkId={item.personalArtworkId}
          initialReflection={item.reflection}
        />
      ) : null}
    </div>
  );
}

function EndVisitButton({ visitId }: { visitId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleEnd() {
    if (pending) {
      return;
    }
    if (!window.confirm(EXHIBITION_VISIT_END_CONFIRM)) {
      return;
    }
    setPending(true);
    setError(null);
    try {
      const href = await endExhibitionVisitAction(visitId);
      clearStoredActiveVisit(visitId);
      router.replace(href);
      router.refresh();
    } catch {
      setError(EXHIBITION_VISIT_ERROR);
      setPending(false);
    }
  }

  return (
    <div className="mt-10">
      <button
        type="button"
        onClick={() => {
          void handleEnd();
        }}
        disabled={pending}
        className="btn-ghost"
      >
        {pending ? "마치는 중..." : "관람 마치기"}
      </button>
      {error ? (
        <p className="mt-2 text-[13px] leading-relaxed text-foreground/80" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ExhibitionVisitUnavailable({
  backHref,
  message = EXHIBITION_VISIT_LOAD_ERROR,
}: {
  backHref: string;
  message?: string;
}) {
  return (
    <div className="page-screen">
      <header className="flex min-h-11 items-center py-1.5">
        <Link
          href={backHref}
          className="app-back-control text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
      </header>
      <p className="text-[13px] leading-relaxed text-muted-foreground" role="alert">
        {message}
      </p>
    </div>
  );
}

export function VisitAddButton({
  visitId,
  artworkId = null,
  personalArtworkId = null,
  initiallyAdded = false,
  returnHref,
  compact = false,
  onAdded,
}: {
  visitId: string;
  artworkId?: string | null;
  personalArtworkId?: string | null;
  initiallyAdded?: boolean;
  returnHref?: string | null;
  compact?: boolean;
  onAdded?: () => void;
}) {
  const router = useRouter();
  const [added, setAdded] = useState(initiallyAdded);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAdded(initiallyAdded);
  }, [initiallyAdded]);

  async function handleAdd() {
    if (pending || added) {
      return;
    }
    setPending(true);
    setError(null);
    try {
      const result = await addArtworkToVisitAction({
        visitId,
        artworkId,
        personalArtworkId,
      });
      setAdded(true);
      onAdded?.();
      if (returnHref) {
        router.push(returnHref);
        return;
      }
      writeStoredActiveVisit({
        visitId: result.visitId,
        exhibitionId: result.exhibitionId,
      });
    } catch {
      setError(EXHIBITION_VISIT_ERROR);
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      {added ? (
        <p className="text-[12px] tracking-wide text-muted-foreground">
          관람 기록에 추가됨
        </p>
      ) : (
        <button
          type="button"
          onClick={() => {
            void handleAdd();
          }}
          disabled={pending}
          className={
            compact
              ? "text-[12px] tracking-wide text-foreground/80 underline decoration-border underline-offset-4 disabled:opacity-50"
              : "btn-secondary mt-2"
          }
        >
          {pending ? "추가하는 중..." : "관람 기록에 추가"}
        </button>
      )}
      {error ? (
        <p className="mt-2 text-[13px] leading-relaxed text-foreground/80" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
