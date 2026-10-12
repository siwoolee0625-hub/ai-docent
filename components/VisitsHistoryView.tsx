"use client";

import {
  EXHIBITION_VISIT_LOAD_ERROR,
  formatVisitDate,
  isActiveVisit,
  type ExhibitionVisitListItem,
} from "@/lib/exhibition-visits";
import { visitDetailHref } from "@/lib/visit-context";
import Link from "next/link";

export function VisitsHistoryView({
  items,
  loadFailed,
}: {
  items: ExhibitionVisitListItem[];
  loadFailed: boolean;
}) {
  return (
    <div className="page-screen">
      <header className="flex min-h-11 items-center py-1.5">
        <Link
          href="/collections"
          className="app-back-control text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
      </header>

      <p className="text-[10px] tracking-[0.28em] text-muted-foreground">
        보관함
      </p>
      <h1 className="mt-1.5 type-page-title break-keep">
        나의 관람 기록
      </h1>

      {loadFailed ? (
        <p className="mt-5 text-[13px] leading-relaxed text-muted-foreground" role="alert">
          {EXHIBITION_VISIT_LOAD_ERROR}
        </p>
      ) : items.length === 0 ? (
        <p className="mt-5 text-[13px] leading-relaxed text-muted-foreground">
          아직 남긴 관람 기록이 없어요.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-border/70 border-y border-border/70">
          {items.map((item) => (
            <li key={item.visit.id}>
              <VisitHistoryRow item={item} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function VisitHistoryRow({ item }: { item: ExhibitionVisitListItem }) {
  const title = item.exhibition?.title ?? "전시";
  const active = isActiveVisit(item.visit);
  const date = formatVisitDate(item.visit.started_at);

  return (
    <Link
      href={visitDetailHref(item.visit.id)}
      className="block py-3.5"
    >
      <p className="break-keep text-[1.08rem] leading-snug">
        {title}
      </p>
      <p className="mt-1 text-[13px] text-muted-foreground">
        {active ? "관람 중" : date}
      </p>
      <p className="mt-0.5 text-[12px] text-muted-foreground">
        본 작품 {item.artworkCount}개
      </p>
    </Link>
  );
}
