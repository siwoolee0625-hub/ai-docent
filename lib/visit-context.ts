import { UUID_PATTERN } from "@/lib/artwork";

export const VISIT_QUERY_PARAM = "visit";
export const ACTIVE_VISIT_STORAGE_KEY = "ai-docent-active-visit-v1";

export type StoredActiveVisit = {
  visitId: string;
  exhibitionId: string;
};

export function isVisitUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function parseVisitId(
  value: string | string[] | null | undefined,
): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) {
    return null;
  }
  const trimmed = raw.trim();
  return isVisitUuid(trimmed) ? trimmed : null;
}

export function withVisitQuery(href: string, visitId: string | null): string {
  if (!visitId || !isVisitUuid(visitId)) {
    return href;
  }

  const [pathWithQuery, hash = ""] = href.split("#");
  const hashSuffix = href.includes("#") ? `#${hash}` : "";
  const [path, existing = ""] = pathWithQuery.split("?");
  const params = new URLSearchParams(existing);
  params.set(VISIT_QUERY_PARAM, visitId);
  const query = params.toString();
  return `${path}?${query}${hashSuffix}`;
}

export function scanHrefForVisit(visitId: string): string {
  return withVisitQuery("/scan", visitId);
}

export function artworkHrefForVisit(
  artworkId: string,
  visitId: string | null,
  tab?: "story" | "artist" | "chat",
): string {
  const params = new URLSearchParams();
  if (tab) {
    params.set("tab", tab);
  }
  if (visitId && isVisitUuid(visitId)) {
    params.set(VISIT_QUERY_PARAM, visitId);
  }
  const query = params.toString();
  return `/artwork/${artworkId}${query ? `?${query}` : ""}`;
}

export function exhibitionVisitHref(exhibitionId: string): string {
  return `/exhibitions/${exhibitionId}/visit`;
}

export function visitDetailHref(visitId: string): string {
  return `/visits/${visitId}`;
}

export function readStoredActiveVisit(): StoredActiveVisit | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(ACTIVE_VISIT_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<StoredActiveVisit>;
    const visitId =
      typeof parsed.visitId === "string" ? parseVisitId(parsed.visitId) : null;
    const exhibitionId =
      typeof parsed.exhibitionId === "string" && isVisitUuid(parsed.exhibitionId)
        ? parsed.exhibitionId
        : null;
    if (!visitId || !exhibitionId) {
      return null;
    }
    return { visitId, exhibitionId };
  } catch {
    return null;
  }
}

export function writeStoredActiveVisit(visit: StoredActiveVisit): void {
  if (typeof window === "undefined") {
    return;
  }
  if (!isVisitUuid(visit.visitId) || !isVisitUuid(visit.exhibitionId)) {
    return;
  }
  try {
    window.sessionStorage.setItem(
      ACTIVE_VISIT_STORAGE_KEY,
      JSON.stringify({
        visitId: visit.visitId,
        exhibitionId: visit.exhibitionId,
      }),
    );
  } catch {
    return;
  }
}

export function clearStoredActiveVisit(visitId?: string | null): void {
  if (typeof window === "undefined") {
    return;
  }
  if (visitId) {
    const current = readStoredActiveVisit();
    if (current && current.visitId !== visitId) {
      return;
    }
  }
  try {
    window.sessionStorage.removeItem(ACTIVE_VISIT_STORAGE_KEY);
  } catch {
    return;
  }
}

export function resolveVisitId(visitIdFromQuery: string | null): string | null {
  return parseVisitId(visitIdFromQuery) ?? readStoredActiveVisit()?.visitId ?? null;
}
