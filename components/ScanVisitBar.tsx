"use client";

import { getVisitContextAction } from "@/app/visits/actions";
import {
  exhibitionVisitHref,
  writeStoredActiveVisit,
} from "@/lib/visit-context";
import Link from "next/link";
import { useEffect, useState } from "react";

export function ScanVisitBar({ visitId }: { visitId: string }) {
  const [exhibitionId, setExhibitionId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getVisitContextAction(visitId).then((context) => {
      if (cancelled || !context?.active) {
        return;
      }
      writeStoredActiveVisit({
        visitId: context.visitId,
        exhibitionId: context.exhibitionId,
      });
      setExhibitionId(context.exhibitionId);
    });
    return () => {
      cancelled = true;
    };
  }, [visitId]);

  if (!exhibitionId) {
    return (
      <p className="mb-4 text-[12px] tracking-wide text-muted-foreground">
        관람 중 · 작품을 찾으면 기록에 남길 수 있어요
      </p>
    );
  }

  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <p className="text-[12px] tracking-wide text-muted-foreground">관람 중</p>
      <Link
        href={exhibitionVisitHref(exhibitionId)}
        className="text-[12px] tracking-wide text-foreground/80 underline decoration-border underline-offset-4"
      >
        관람으로 돌아가기
      </Link>
    </div>
  );
}
