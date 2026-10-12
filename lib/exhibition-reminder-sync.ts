import { isDemoModeClient } from "@/lib/demo-mode";
import { readNotificationDecision } from "@/lib/device-permissions";
import { isExhibitionUuid } from "@/lib/exhibition";
import {
  cancelExhibitionReminders,
  hasQueuedExhibitionReminders,
  notificationPermissionForDelivery,
  replaceExhibitionReminders,
} from "@/lib/exhibition-reminder-delivery";
import {
  planExhibitionReminders,
  type ExhibitionReminderSource,
} from "@/lib/exhibition-reminders";
import { createClient } from "@/lib/supabase/client";

export const EXHIBITION_REMINDER_SYNC_EVENT = "ai-docent-exhibition-reminders-sync";

export async function syncSavedExhibitionReminders(
  savedIds: readonly string[],
): Promise<void> {
  if (typeof window === "undefined" || isDemoModeClient()) {
    return;
  }

  if (readNotificationDecision() !== "opted-in") {
    if (hasQueuedExhibitionReminders()) {
      await cancelExhibitionReminders();
    }
    return;
  }

  const permission = await notificationPermissionForDelivery();
  if (permission !== "granted") {
    if (hasQueuedExhibitionReminders()) {
      await cancelExhibitionReminders();
    }
    return;
  }

  const ids = uniqueIds(savedIds).filter(isExhibitionUuid);
  const sources = ids.length === 0 ? [] : await fetchReminderSources(ids);
  const reminders = planExhibitionReminders({ exhibitions: sources });
  const result = await replaceExhibitionReminders(reminders);
  if (!result.ok) {
    console.error("Exhibition reminders were not scheduled.", result.channel);
  }
}

async function fetchReminderSources(
  ids: readonly string[],
): Promise<ExhibitionReminderSource[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("exhibitions")
    .select("id, title, start_date, end_date")
    .in("id", [...ids]);

  if (error) {
    throw error;
  }

  return (data ?? []).flatMap((row) => {
    const id = typeof row.id === "string" ? row.id : "";
    if (!id) {
      return [];
    }
    return [
      {
        id,
        title: typeof row.title === "string" ? row.title : "",
        start_date: typeof row.start_date === "string" ? row.start_date : null,
        end_date: typeof row.end_date === "string" ? row.end_date : null,
      },
    ];
  });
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
