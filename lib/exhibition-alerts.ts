import { parseExhibitionDate } from "@/lib/exhibition";
import { dateDiffDays, koreaTodayIso } from "@/lib/exhibitions";

export const EXHIBITION_ALERT_LIMIT = 3;
export const EXHIBITION_ALERT_WINDOW_DAYS = 7;

export type ExhibitionAlertKind =
  | "ends_today"
  | "starts_today"
  | "ending_soon"
  | "starting_soon";

export type ExhibitionAlertSource = {
  id: string;
  title?: string | null;
  start_date?: string | null;
  end_date?: string | null;
};

export type ExhibitionAlert = {
  exhibitionId: string;
  title: string;
  kind: ExhibitionAlertKind;
  days: number;
  relevantDate: string;
  priority: 1 | 2 | 3 | 4;
  kicker: string;
  body: string;
  message: string;
};

export type SavedExhibitionStatusLabel =
  | "종료됨"
  | "오늘 종료"
  | "오늘 시작"
  | `${number}일 후 종료`
  | `${number}일 후 시작`;

const PRIORITY: Record<ExhibitionAlertKind, 1 | 2 | 3 | 4> = {
  ends_today: 1,
  starts_today: 2,
  ending_soon: 3,
  starting_soon: 4,
};

type DeriveSavedExhibitionAlertsInput = {
  savedExhibitionIds: readonly string[];
  exhibitions: readonly ExhibitionAlertSource[];
  today?: string;
  now?: Date;
  demo?: boolean;
  loggedIn?: boolean;
  limit?: number;
};

/**
 * Derive in-app saved-exhibition alerts from saved IDs + catalog dates.
 * Pure: no I/O, no persistence, no unread state.
 */
export function deriveSavedExhibitionAlerts(
  input: DeriveSavedExhibitionAlertsInput,
): ExhibitionAlert[] {
  if (input.demo || input.loggedIn === false) {
    return [];
  }

  const savedIds = uniqueIds(input.savedExhibitionIds);
  if (savedIds.length === 0) {
    return [];
  }

  const today = input.today ?? koreaTodayIso(input.now);
  const byId = indexExhibitions(input.exhibitions);
  const alerts: ExhibitionAlert[] = [];

  for (const id of savedIds) {
    const exhibition = byId.get(id);
    if (!exhibition) {
      continue;
    }
    const alert = exhibitionAlertFor(exhibition, today);
    if (alert) {
      alerts.push(alert);
    }
  }

  alerts.sort(compareExhibitionAlerts);
  const limit = input.limit ?? EXHIBITION_ALERT_LIMIT;
  return alerts.slice(0, limit);
}

export function savedExhibitionStatusLabel(
  exhibition: ExhibitionAlertSource,
  today: string = koreaTodayIso(),
): SavedExhibitionStatusLabel | null {
  const dates = structuredExhibitionDates(exhibition);
  if (!dates.ok) {
    return null;
  }

  const { start, end } = dates;
  if (end && end < today) {
    return "종료됨";
  }

  if (end) {
    const daysToEnd = dateDiffDays(today, end);
    if (daysToEnd === 0 && isOngoing(start, today)) {
      return "오늘 종료";
    }
    if (isWithinAlertWindow(daysToEnd) && isOngoing(start, today)) {
      return `${daysToEnd}일 후 종료`;
    }
  }

  if (start) {
    const daysToStart = dateDiffDays(today, start);
    if (daysToStart === 0 && !hasEnded(end, today)) {
      return "오늘 시작";
    }
    if (isWithinAlertWindow(daysToStart) && !hasEnded(end, today)) {
      return `${daysToStart}일 후 시작`;
    }
  }

  return null;
}

export function structuredExhibitionDate(value: unknown): string | null {
  const parsed = parseExhibitionDate(value);
  if (!parsed || !isValidIsoCalendarDate(parsed)) {
    return null;
  }
  return parsed;
}

function exhibitionAlertFor(
  exhibition: ExhibitionAlertSource,
  today: string,
): ExhibitionAlert | null {
  const title = exhibition.title?.trim();
  if (!title) {
    return null;
  }

  const dates = structuredExhibitionDates(exhibition);
  if (!dates.ok) {
    if (dates.malformed) {
      console.warn("Skipping exhibition alert: invalid date", {
        exhibitionId: exhibition.id,
      });
    }
    return null;
  }

  const { start, end } = dates;
  const kind = classifyExhibitionAlert(start, end, today);
  if (!kind) {
    return null;
  }

  const days =
    kind === "ends_today" || kind === "ending_soon"
      ? dateDiffDays(today, end as string)
      : dateDiffDays(today, start as string);
  const relevantDate =
    kind === "ends_today" || kind === "ending_soon"
      ? (end as string)
      : (start as string);

  return {
    exhibitionId: exhibition.id,
    title,
    kind,
    days,
    relevantDate,
    priority: PRIORITY[kind],
    kicker: alertKicker(kind),
    body: alertBody(kind, days),
    message: alertMessage(title, kind, days),
  };
}

function classifyExhibitionAlert(
  start: string | null,
  end: string | null,
  today: string,
): ExhibitionAlertKind | null {
  if (end && end < today) {
    return null;
  }

  const daysToEnd = end ? dateDiffDays(today, end) : null;
  const daysToStart = start ? dateDiffDays(today, start) : null;
  const ongoing = isOngoing(start, today);

  if (daysToEnd === 0 && ongoing) {
    return "ends_today";
  }
  if (daysToStart === 0 && !hasEnded(end, today)) {
    return "starts_today";
  }
  if (
    daysToEnd !== null &&
    isWithinAlertWindow(daysToEnd) &&
    ongoing
  ) {
    return "ending_soon";
  }
  if (
    daysToStart !== null &&
    isWithinAlertWindow(daysToStart) &&
    !hasEnded(end, today)
  ) {
    return "starting_soon";
  }

  return null;
}

function structuredExhibitionDates(exhibition: ExhibitionAlertSource): {
  ok: true;
  start: string | null;
  end: string | null;
} | {
  ok: false;
  malformed: boolean;
} {
  const startRaw = presentDateRaw(exhibition.start_date);
  const endRaw = presentDateRaw(exhibition.end_date);
  const start = startRaw ? structuredExhibitionDate(startRaw) : null;
  const end = endRaw ? structuredExhibitionDate(endRaw) : null;

  if ((startRaw && !start) || (endRaw && !end)) {
    return { ok: false, malformed: true };
  }
  if (start && end && end < start) {
    return { ok: false, malformed: true };
  }

  return { ok: true, start, end };
}

function alertKicker(kind: ExhibitionAlertKind): string {
  switch (kind) {
    case "ends_today":
      return "오늘 종료";
    case "starts_today":
      return "오늘 시작";
    case "ending_soon":
      return "곧 끝나는 전시";
    case "starting_soon":
      return "곧 시작하는 전시";
  }
}

function alertBody(kind: ExhibitionAlertKind, days: number): string {
  switch (kind) {
    case "ends_today":
      return "오늘까지 관람할 수 있어요";
    case "starts_today":
      return "오늘 시작해요";
    case "ending_soon":
      return `${days}일 후 종료돼요`;
    case "starting_soon":
      return `${days}일 후 시작해요`;
  }
}

function alertMessage(
  title: string,
  kind: ExhibitionAlertKind,
  days: number,
): string {
  switch (kind) {
    case "ends_today":
      return `${title}이 오늘 종료돼요.`;
    case "starts_today":
      return `${title}이 오늘 시작해요.`;
    case "ending_soon":
      return `${title}이 ${days}일 후 종료돼요.`;
    case "starting_soon":
      return `${title}이 ${days}일 후 시작해요.`;
  }
}

function compareExhibitionAlerts(
  left: ExhibitionAlert,
  right: ExhibitionAlert,
): number {
  if (left.priority !== right.priority) {
    return left.priority - right.priority;
  }
  if (left.relevantDate !== right.relevantDate) {
    return left.relevantDate.localeCompare(right.relevantDate);
  }
  if (left.days !== right.days) {
    return left.days - right.days;
  }
  return left.title.localeCompare(right.title, "ko");
}

function indexExhibitions(
  exhibitions: readonly ExhibitionAlertSource[],
): Map<string, ExhibitionAlertSource> {
  const byId = new Map<string, ExhibitionAlertSource>();
  for (const exhibition of exhibitions) {
    const id = exhibition.id?.trim();
    if (!id || byId.has(id)) {
      continue;
    }
    byId.set(id, exhibition);
  }
  return byId;
}

function uniqueIds(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const id of ids) {
    const trimmed = id.trim();
    if (!trimmed || seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    unique.push(trimmed);
  }
  return unique;
}

function isValidIsoCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

function presentDateRaw(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isOngoing(start: string | null, today: string): boolean {
  return start !== null && start <= today;
}

function hasEnded(end: string | null, today: string): boolean {
  return end !== null && end < today;
}

function isWithinAlertWindow(days: number): boolean {
  return days >= 1 && days <= EXHIBITION_ALERT_WINDOW_DAYS;
}
