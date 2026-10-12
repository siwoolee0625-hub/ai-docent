import { isNativeApp, nativePlatform } from "@/lib/device-permission-client";
import {
  EXHIBITION_REMINDER_SCHEDULE_KEY,
  type OsPermissionState,
} from "@/lib/device-permissions";
import { isExhibitionUuid } from "@/lib/exhibition";
import type { ExhibitionReminder } from "@/lib/exhibition-reminders";
import type { LocalNotificationsPlugin } from "@capacitor/local-notifications";

const CHANNEL_ID = "exhibition-reminders";
const WEB_ARM_LIMIT_MS = 24 * 60 * 60 * 1000;

export type ReminderDeliveryResult = {
  ok: boolean;
  channel: "native" | "web" | "none";
  queued: number;
};

type StoredReminder = {
  id: number;
  exhibitionId: string;
  title: string;
  body: string;
  at: string;
};

const webTimers = new Map<number, number>();
let tapListenerReady = false;

export function hasQueuedExhibitionReminders(): boolean {
  return readStoredReminders().length > 0;
}

export async function cancelExhibitionReminders(): Promise<void> {
  const stored = readStoredReminders();
  clearWebTimers();
  writeStoredReminders([]);
  if (!isNativeApp() || stored.length === 0) {
    return;
  }
  const plugin = await loadNativeNotifications();
  if (!plugin) {
    return;
  }
  await plugin.cancel({
    notifications: stored.map((reminder) => ({ id: reminder.id })),
  });
}

/**
 * Replaces the saved-exhibition reminder queue.
 * Does not request notification permission. Callers must already have a grant.
 * Android schedules inexact alarms so the exact-alarm setting is not opened.
 */
export async function replaceExhibitionReminders(
  reminders: readonly ExhibitionReminder[],
): Promise<ReminderDeliveryResult> {
  if (isNativeApp()) {
    return replaceNativeReminders(reminders);
  }
  return replaceWebReminders(reminders);
}

export async function notificationPermissionForDelivery(): Promise<OsPermissionState> {
  if (!isNativeApp()) {
    if (typeof Notification === "undefined") {
      return "unavailable";
    }
    if (
      Notification.permission === "granted" ||
      Notification.permission === "denied"
    ) {
      return Notification.permission;
    }
    return "prompt";
  }
  const plugin = await loadNativeNotifications();
  if (!plugin) {
    return "unavailable";
  }
  try {
    const status = await plugin.checkPermissions();
    if (status.display === "granted" || status.display === "denied") {
      return status.display;
    }
    if (
      status.display === "prompt" ||
      status.display === "prompt-with-rationale"
    ) {
      return "prompt";
    }
    return "unavailable";
  } catch {
    return "unavailable";
  }
}

async function replaceNativeReminders(
  reminders: readonly ExhibitionReminder[],
): Promise<ReminderDeliveryResult> {
  const plugin = await loadNativeNotifications();
  if (!plugin) {
    return { ok: false, channel: "none", queued: 0 };
  }

  const permission = await plugin.checkPermissions();
  if (permission.display !== "granted") {
    return { ok: false, channel: "native", queued: 0 };
  }

  const previous = readStoredReminders();
  if (previous.length > 0) {
    await plugin.cancel({
      notifications: previous.map((reminder) => ({ id: reminder.id })),
    });
  }

  if (nativePlatform() === "android") {
    await plugin.createChannel({
      id: CHANNEL_ID,
      name: "전시 알림",
      description: "저장한 전시의 시작과 종료가 가까워지면 알려드려요.",
      importance: 3,
    });
  }

  if (reminders.length > 0) {
    await plugin.schedule({
      notifications: reminders.map((reminder) => ({
        id: reminder.id,
        title: reminder.title,
        body: reminder.body,
        channelId: CHANNEL_ID,
        schedule: {
          at: reminder.at,
          allowWhileIdle: true,
        },
        isExactNotification: false,
        extra: { exhibitionId: reminder.exhibitionId },
      })),
    });
  }

  writeStoredReminders(reminders);
  ensureTapListener(plugin);
  return { ok: true, channel: "native", queued: reminders.length };
}

function replaceWebReminders(
  reminders: readonly ExhibitionReminder[],
): ReminderDeliveryResult {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") {
    return { ok: false, channel: "none", queued: 0 };
  }

  clearWebTimers();
  writeStoredReminders(reminders);
  const now = Date.now();
  for (const reminder of reminders) {
    const delay = reminder.at.getTime() - now;
    if (delay <= 0 || delay > WEB_ARM_LIMIT_MS) {
      continue;
    }
    const handle = window.setTimeout(() => {
      webTimers.delete(reminder.id);
      showWebReminder(reminder);
    }, delay);
    webTimers.set(reminder.id, handle);
  }
  return { ok: true, channel: "web", queued: reminders.length };
}

function showWebReminder(reminder: ExhibitionReminder): void {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") {
    return;
  }
  try {
    const notification = new Notification(reminder.title, {
      body: reminder.body,
      tag: `exhibition-reminder-${reminder.id}`,
      lang: "ko",
    });
    notification.onclick = () => {
      window.focus();
      if (isExhibitionUuid(reminder.exhibitionId)) {
        window.location.assign(`/exhibitions/${reminder.exhibitionId}`);
      }
    };
  } catch (error) {
    console.error("Exhibition reminder notification failed:", error);
  }
}

function ensureTapListener(plugin: LocalNotificationsPlugin): void {
  if (tapListenerReady) {
    return;
  }
  tapListenerReady = true;
  void plugin.addListener("localNotificationActionPerformed", (event) => {
    const extra = event.notification.extra as { exhibitionId?: unknown } | undefined;
    const exhibitionId = extra?.exhibitionId;
    if (typeof exhibitionId === "string" && isExhibitionUuid(exhibitionId)) {
      window.location.assign(`/exhibitions/${exhibitionId}`);
    }
  });
}

async function loadNativeNotifications(): Promise<LocalNotificationsPlugin | null> {
  if (!isNativeApp()) {
    return null;
  }
  try {
    const mod = await import("@capacitor/local-notifications");
    return mod.LocalNotifications;
  } catch {
    return null;
  }
}

function clearWebTimers(): void {
  for (const handle of webTimers.values()) {
    window.clearTimeout(handle);
  }
  webTimers.clear();
}

function readStoredReminders(): StoredReminder[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(EXHIBITION_REMINDER_SCHEDULE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isStoredReminder);
  } catch {
    return [];
  }
}

function writeStoredReminders(reminders: readonly ExhibitionReminder[]): void {
  if (typeof window === "undefined") {
    return;
  }
  const stored: StoredReminder[] = reminders.map((reminder) => ({
    id: reminder.id,
    exhibitionId: reminder.exhibitionId,
    title: reminder.title,
    body: reminder.body,
    at: reminder.at.toISOString(),
  }));
  try {
    window.localStorage.setItem(
      EXHIBITION_REMINDER_SCHEDULE_KEY,
      JSON.stringify(stored),
    );
  } catch {
    // Ignore storage access errors.
  }
}

function isStoredReminder(value: unknown): value is StoredReminder {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as StoredReminder;
  return (
    typeof record.id === "number" &&
    typeof record.exhibitionId === "string" &&
    typeof record.title === "string" &&
    typeof record.body === "string" &&
    typeof record.at === "string"
  );
}
