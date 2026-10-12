export type ArtworkImageDebugInfo = {
  id?: string | null;
  title?: string | null;
  source?: string | null;
};

export type ArtworkImageDebugStage =
  | "thumb"
  | "optimized"
  | "original"
  | "fallback";

export function isArtworkImageDebugEnabled(): boolean {
  return process.env.NODE_ENV !== "production";
}

export function logArtworkImageDebug(detail: {
  event: "attempt" | "loaded" | "fail" | "exhausted";
  artwork?: ArtworkImageDebugInfo | null;
  stage: ArtworkImageDebugStage | "none";
  url: string | null;
}): void {
  if (!isArtworkImageDebugEnabled() || typeof window === "undefined") {
    return;
  }

  const id = detail.artwork?.id?.trim() || "-";
  const title = detail.artwork?.title?.trim() || "-";
  const source = detail.artwork?.source?.trim() || "-";
  const url = detail.url ?? "-";
  const line = `[artwork-image] ${detail.event} id=${id} title=${JSON.stringify(title)} source=${source} stage=${detail.stage} url=${url}`;

  if (detail.event === "loaded") {
    console.info(line);
    return;
  }
  if (detail.event === "attempt") {
    console.info(line);
    return;
  }
  console.warn(line);
}
