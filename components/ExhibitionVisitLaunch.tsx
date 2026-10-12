"use client";

import { startExhibitionVisitAction } from "@/app/visits/actions";
import {
  EXHIBITION_VISIT_ERROR,
  EXHIBITION_VISIT_UNAUTHENTICATED,
  ExhibitionVisitError,
  visitLaunchLabel,
} from "@/lib/exhibition-visits";
import {
  exhibitionVisitHref,
  writeStoredActiveVisit,
} from "@/lib/visit-context";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export function ExhibitionVisitLaunch({
  exhibitionId,
  activeVisitId,
  signedIn,
}: {
  exhibitionId: string;
  activeVisitId: string | null;
  signedIn: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasActive = Boolean(activeVisitId);
  const label = visitLaunchLabel(hasActive);

  function loginHref() {
    const next =
      pathname && pathname.startsWith("/") && !pathname.startsWith("//")
        ? pathname
        : `/exhibitions/${exhibitionId}`;
    return `/?next=${encodeURIComponent(next)}`;
  }

  async function handleClick() {
    if (pending) {
      return;
    }

    if (!signedIn) {
      router.push(loginHref());
      return;
    }

    setError(null);
    setPending(true);
    try {
      if (hasActive) {
        router.push(exhibitionVisitHref(exhibitionId));
        return;
      }
      const started = await startExhibitionVisitAction(exhibitionId);
      writeStoredActiveVisit(started);
      router.push(exhibitionVisitHref(started.exhibitionId));
    } catch (caught) {
      if (
        caught instanceof ExhibitionVisitError &&
        caught.code === "unauthenticated"
      ) {
        router.push(loginHref());
        return;
      }
      const message =
        caught instanceof Error && caught.message.trim()
          ? caught.message
          : EXHIBITION_VISIT_ERROR;
      if (message === EXHIBITION_VISIT_UNAUTHENTICATED) {
        router.push(loginHref());
        return;
      }
      setError(message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={() => {
          void handleClick();
        }}
        disabled={pending}
        className="btn-primary"
      >
        {pending ? "여는 중..." : label}
      </button>
      {error ? (
        <p className="mt-2 text-[13px] leading-relaxed text-foreground/80" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
