import {
  EXHIBITION_ALERT_WINDOW_DAYS,
  structuredExhibitionDate,
} from "@/lib/exhibition-alerts";
import { koreaTodayIso } from "@/lib/exhibitions";

export type ExhibitionReminderKind =
  | "starting_soon"
  | "starts_today"
  | "ending_soon"
  | "ends_today";

export type ExhibitionReminderSource = {
  id: string;
  title?: string | null;
  start_date?: string | null;
  end_date?: string | null;
};

export type ExhibitionReminder = {
  id: number;
  exhibitionId: string;
  kind: ExhibitionReminderKind;
  title: string;
  body: string;
  at: Date;
};

const REMINDER_TITLE = "전시 알림";
const REMINDER_HOUR_KST = 9;

export function planExhibitionReminders(input: {
  exhibitions: readonly ExhibitionReminderSource[];
  now?: Date;
}): ExhibitionReminder[] {
  const now = input.now ?? new Date();
  const today = koreaTodayIso(now);
  const reminders: ExhibitionReminder[] = [];
  const seen = new Set<string>();

  for (const exhibition of input.exhibitions) {
    const id = exhibition.id.trim();
    const title = exhibition.title?.trim() ?? "";
    if (!id || !title || seen.has(id)) {
      continue;
    }
    seen.add(id);

    const start = calendarDate(exhibition.start_date);
    const end = calendarDate(exhibition.end_date);
    if ((exhibition.start_date && !start) || (exhibition.end_date && !end)) {
      continue;
    }
    if (start && end && end < start) {
      continue;
    }
    if (end && end < today) {
      continue;
    }

    if (start && start >= today) {
      pushIfFuture(reminders, {
        exhibitionId: id,
        kind: "starting_soon",
        at: koreaMorning(shiftIsoDate(start, -EXHIBITION_ALERT_WINDOW_DAYS)),
        body: `${title}이 ${EXHIBITION_ALERT_WINDOW_DAYS}일 후 시작해요.`,
        now,
      });
      pushIfFuture(reminders, {
        exhibitionId: id,
        kind: "starts_today",
        at: koreaMorning(start),
        body: `${title}이 오늘 시작해요.`,
        now,
      });
    }

    if (end && end >= today) {
      pushIfFuture(reminders, {
        exhibitionId: id,
        kind: "ending_soon",
        at: koreaMorning(shiftIsoDate(end, -EXHIBITION_ALERT_WINDOW_DAYS)),
        body: `${title}이 ${EXHIBITION_ALERT_WINDOW_DAYS}일 후 종료돼요.`,
        now,
      });
      pushIfFuture(reminders, {
        exhibitionId: id,
        kind: "ends_today",
        at: koreaMorning(end),
        body: `${title}이 오늘 종료돼요.`,
        now,
      });
    }
  }

  reminders.sort((left, right) => left.at.getTime() - right.at.getTime());
  return reminders;
}

export function koreaMorning(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map((part) => Number(part));
  return new Date(Date.UTC(year, month - 1, day, REMINDER_HOUR_KST - 9, 0, 0));
}

export function shiftIsoDate(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map((part) => Number(part));
  const utc = new Date(Date.UTC(year, month - 1, day));
  utc.setUTCDate(utc.getUTCDate() + days);
  const nextYear = utc.getUTCFullYear();
  const nextMonth = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const nextDay = String(utc.getUTCDate()).padStart(2, "0");
  return `${nextYear}-${nextMonth}-${nextDay}`;
}

export function exhibitionReminderId(
  exhibitionId: string,
  kind: ExhibitionReminderKind,
): number {
  const key = `${kind}:${exhibitionId}`;
  let hash = 2166136261;
  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 2_000_000_000 + 1;
}

function calendarDate(value: string | null | undefined): string | null {
  if (typeof value !== "string") {
    return null;
  }
  return structuredExhibitionDate(value);
}

function pushIfFuture(
  reminders: ExhibitionReminder[],
  input: {
    exhibitionId: string;
    kind: ExhibitionReminderKind;
    at: Date;
    body: string;
    now: Date;
  },
): void {
  if (input.at.getTime() <= input.now.getTime()) {
    return;
  }
  reminders.push({
    id: exhibitionReminderId(input.exhibitionId, input.kind),
    exhibitionId: input.exhibitionId,
    kind: input.kind,
    title: REMINDER_TITLE,
    body: input.body,
    at: input.at,
  });
}
