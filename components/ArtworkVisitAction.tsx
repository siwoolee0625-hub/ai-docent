"use client";

import { VisitAddButton } from "@/components/ExhibitionVisitView";
import { getVisitMembershipAction } from "@/app/visits/actions";
import { exhibitionVisitHref, resolveVisitId, writeStoredActiveVisit } from "@/lib/visit-context";
import Link from "next/link";
import { useEffect, useState } from "react";

export function ArtworkVisitAction({
  artworkId,
  visitIdFromQuery,
}: {
  artworkId: string;
  visitIdFromQuery: string | null;
}) {
  const [state, setState] = useState<{
    visitId: string;
    exhibitionId: string;
    added: boolean;
  } | null>(null);

  useEffect(() => {
    const visitId = resolveVisitId(visitIdFromQuery);
    if (!visitId) {
      setState(null);
      return;
    }

    let cancelled = false;
    void getVisitMembershipAction({ visitId, artworkId }).then((membership) => {
      if (cancelled) {
        return;
      }
      if (!membership || !membership.active) {
        setState(null);
        return;
      }
      writeStoredActiveVisit({
        visitId: membership.visitId,
        exhibitionId: membership.exhibitionId,
      });
      setState({
        visitId: membership.visitId,
        exhibitionId: membership.exhibitionId,
        added: membership.added,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [artworkId, visitIdFromQuery]);

  if (!state) {
    return null;
  }

  return (
    <div className="mt-3">
      <VisitAddButton
        visitId={state.visitId}
        artworkId={artworkId}
        initiallyAdded={state.added}
        compact
      />
      <Link
        href={exhibitionVisitHref(state.exhibitionId)}
        className="mt-2 inline-block text-[12px] tracking-wide text-muted-foreground hover:text-foreground"
      >
        관람으로 돌아가기
      </Link>
    </div>
  );
}
