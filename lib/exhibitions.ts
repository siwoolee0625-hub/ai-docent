import type { Exhibition } from "@/lib/exhibition";

export type ExhibitionStatus = "current" | "upcoming" | "ended";

export function koreaTodayIso(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
  }).format(now);
}

export function exhibitionStatusLabel(status: ExhibitionStatus): string {
  switch (status) {
    case "current":
      return "진행 중";
    case "upcoming":
      return "예정";
    case "ended":
      return "종료";
  }
}

export function exhibitionStatus(
  exhibition: Pick<Exhibition, "start_date" | "end_date">,
  today: string = koreaTodayIso(),
): ExhibitionStatus {
  if (exhibition.end_date < today) {
    return "ended";
  }
  if (exhibition.start_date > today) {
    return "upcoming";
  }
  return "current";
}

export function isCurrentExhibition(
  exhibition: Pick<Exhibition, "start_date" | "end_date">,
  today: string = koreaTodayIso(),
): boolean {
  return exhibitionStatus(exhibition, today) === "current";
}

export function isUpcomingExhibition(
  exhibition: Pick<Exhibition, "start_date" | "end_date">,
  today: string = koreaTodayIso(),
): boolean {
  return exhibitionStatus(exhibition, today) === "upcoming";
}

export function isActiveExhibition(
  exhibition: Pick<Exhibition, "start_date" | "end_date">,
  today: string = koreaTodayIso(),
): boolean {
  return exhibition.end_date >= today;
}

export function partitionExhibitions(
  exhibitions: Exhibition[],
  today: string = koreaTodayIso(),
): {
  current: Exhibition[];
  upcoming: Exhibition[];
} {
  const current: Exhibition[] = [];
  const upcoming: Exhibition[] = [];

  for (const exhibition of exhibitions) {
    const status = exhibitionStatus(exhibition, today);
    if (status === "current") {
      current.push(exhibition);
    } else if (status === "upcoming") {
      upcoming.push(exhibition);
    }
  }

  current.sort(compareCurrentExhibitions);
  upcoming.sort(compareUpcomingExhibitions);

  return { current, upcoming };
}

export function compareCurrentExhibitions(
  left: Pick<Exhibition, "end_date" | "title">,
  right: Pick<Exhibition, "end_date" | "title">,
): number {
  if (left.end_date !== right.end_date) {
    return left.end_date.localeCompare(right.end_date);
  }
  return left.title.localeCompare(right.title, "ko");
}

export function compareUpcomingExhibitions(
  left: Pick<Exhibition, "start_date" | "title">,
  right: Pick<Exhibition, "start_date" | "title">,
): number {
  if (left.start_date !== right.start_date) {
    return left.start_date.localeCompare(right.start_date);
  }
  return left.title.localeCompare(right.title, "ko");
}

export function daysUntilStart(
  exhibition: Pick<Exhibition, "start_date">,
  today: string = koreaTodayIso(),
): number {
  return dateDiffDays(today, exhibition.start_date);
}

export function daysUntilEnd(
  exhibition: Pick<Exhibition, "end_date">,
  today: string = koreaTodayIso(),
): number {
  return dateDiffDays(today, exhibition.end_date);
}

export function dateDiffDays(fromIso: string, toIso: string): number {
  const from = parseUtcDate(fromIso);
  const to = parseUtcDate(toIso);
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

function parseUtcDate(value: string): Date {
  return new Date(`${value}T00:00:00Z`);
}

export const EXHIBITIONS_TABS = [
  "recommended",
  "current",
  "upcoming",
  "saved",
] as const;

export type ExhibitionsTab = (typeof EXHIBITIONS_TABS)[number];

export const DEFAULT_EXHIBITIONS_TAB: ExhibitionsTab = "recommended";

export function parseExhibitionsTab(value: unknown): ExhibitionsTab {
  const raw = Array.isArray(value) ? value[0] : value;
  if (
    raw === "recommended" ||
    raw === "current" ||
    raw === "upcoming" ||
    raw === "saved"
  ) {
    return raw;
  }
  return DEFAULT_EXHIBITIONS_TAB;
}

export function exhibitionsTabHref(tab: ExhibitionsTab): string {
  return tab === DEFAULT_EXHIBITIONS_TAB ? "/exhibitions" : `/exhibitions?tab=${tab}`;
}
