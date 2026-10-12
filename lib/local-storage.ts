export const TRUST_NOTICE_KEY = "ai-docent:trust-notice-dismissed";
export const RECENTLY_VIEWED_KEY = "ai-docent:recently-viewed-ids";

export function readStringArray(key: string): string[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((value): value is string => typeof value === "string");
  } catch {
    return [];
  }
}

export function writeStringArray(key: string, value: string[]): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}