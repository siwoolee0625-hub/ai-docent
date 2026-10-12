import {
  IDENTIFY_FILE_TOO_LARGE_MESSAGE,
  IDENTIFY_MAX_FILE_BYTES,
} from "@/lib/artwork-identify-upload";

export const AI_AUTH_REQUIRED_MESSAGE =
  "로그인이 필요해요. 다시 로그인한 뒤 시도해 주세요.";

export const AI_RATE_LIMIT_MESSAGE =
  "요청이 너무 많아요. 잠시 후 다시 시도해 주세요.";

export const AI_DAILY_QUOTA_MESSAGE =
  "오늘 사용할 수 있는 AI 안내 횟수를 모두 사용했어요. 내일 다시 시도해 주세요.";

export const AI_HISTORY_TOO_LONG_MESSAGE =
  "대화 내용이 너무 길어요. 질문을 짧게 나누어 다시 물어봐 주세요.";

export const AI_HISTORY_INVALID_MESSAGE = "대화 내용을 확인해 주세요.";

export const AI_INPUT_TOO_LONG_MESSAGE =
  "입력한 내용이 너무 길어요. 조금 짧게 다시 시도해 주세요.";

export const AI_QUESTION_TOO_LONG_MESSAGE =
  "질문이 너무 길어요. 조금 짧게 다시 물어봐 주세요.";

export const AI_QUOTA_UNAVAILABLE_MESSAGE =
  "AI 안내를 잠시 사용할 수 없어요. 잠시 후 다시 시도해 주세요.";

export const AI_MAX_QUESTION_CHARS = 800;
export const AI_MAX_HISTORY_MESSAGES = 6;
export const AI_MAX_HISTORY_MESSAGE_CHARS = 4000;
export const AI_MAX_HISTORY_TOTAL_CHARS = 16_000;
export const AI_MAX_CHAT_BODY_BYTES = 48 * 1024;
export const AI_MAX_ANALYSIS_CHARS = 32_000;
export const AI_MAX_HINT_CHARS = 200;
export const AI_MAX_VISUAL_EXPLANATION_CHARS = 16_000;

const UPLOAD_CONTENT_LENGTH_SLACK_BYTES = 256 * 1024;
const BURST_WINDOW_MS = 10 * 60 * 1000;
const USER_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type AiAudience = "app" | "demo";
export type AiAction = "identify" | "similar" | "explain" | "chat";

export const AI_ACTION_COST: Record<AiAction, number> = {
  identify: 4,
  similar: 2,
  explain: 3,
  chat: 1,
};

export const AI_QUOTA_LIMITS: Record<AiAudience, AiQuotaLimits> = {
  app: { burst: 48, daily: 240 },
  demo: { burst: 24, daily: 80 },
};

export type AiQuotaLimits = {
  burst: number;
  daily: number;
};

export type QuotaStoreOutcome =
  | { status: "ok"; allowed: true }
  | { status: "ok"; allowed: false; reason: "rate" | "daily" }
  | { status: "unavailable" }
  | { status: "error" };

export function isVerifiedUserId(value: string | null | undefined): value is string {
  return typeof value === "string" && USER_ID_PATTERN.test(value);
}

/** Quota rows for a signed-in user. Demo rows use `ip:` and are not this subject. */
export function userAiUsageSubject(userId: string): string | null {
  if (!isVerifiedUserId(userId)) {
    return null;
  }
  return `user:${userId}`;
}

/**
 * Quota identity comes from the verified session, or from a server-side IP hash
 * on the demo routes. A user id in the request body is ignored.
 */
export function selectQuotaSubject(input: {
  audience: AiAudience;
  verifiedUserId: string | null;
  clientSuppliedUserId?: string | null;
  ipHash: string;
}):
  | { ok: true; subject: string }
  | { ok: false; status: 401; message: string } {
  void input.clientSuppliedUserId;

  if (input.audience === "app") {
    if (!isVerifiedUserId(input.verifiedUserId)) {
      return { ok: false, status: 401, message: AI_AUTH_REQUIRED_MESSAGE };
    }
    return { ok: true, subject: `user:${input.verifiedUserId}` };
  }

  return { ok: true, subject: `ip:${input.ipHash}` };
}

export function decisionFromQuotaOutcome(
  outcome: QuotaStoreOutcome,
): { ok: true } | { ok: false; status: number; message: string } {
  if (outcome.status === "unavailable" || outcome.status === "error") {
    return { ok: false, status: 503, message: AI_QUOTA_UNAVAILABLE_MESSAGE };
  }
  if (!outcome.allowed) {
    if (outcome.reason === "daily") {
      return { ok: false, status: 429, message: AI_DAILY_QUOTA_MESSAGE };
    }
    return { ok: false, status: 429, message: AI_RATE_LIMIT_MESSAGE };
  }
  return { ok: true };
}

const QUOTA_SUBJECT_PATTERN =
  /^(?:user:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|ip:[0-9a-f]{64})$/i;

export function isQuotaSubject(subject: string): boolean {
  return QUOTA_SUBJECT_PATTERN.test(subject);
}

/**
 * Demo quota identity. On Vercel, only platform-set IP headers are accepted.
 * Client-supplied forwarding headers cannot mint a new bucket.
 * Off Vercel every demo caller shares one bucket.
 */
export function trustedClientIp(input: {
  getHeader: (name: string) => string | null;
  platform: "vercel" | "other";
}): string {
  if (input.platform !== "vercel") {
    return "untrusted";
  }

  const vercelIp = firstPlatformIp(input.getHeader("x-vercel-forwarded-for"));
  if (vercelIp) {
    return vercelIp;
  }

  const realIp = firstPlatformIp(input.getHeader("x-real-ip"));
  if (realIp) {
    return realIp;
  }

  return "untrusted";
}

function firstPlatformIp(value: string | null): string | null {
  const first = value?.split(",")[0]?.trim() ?? "";
  if (!first || first.length > 128 || /\s/.test(first)) {
    return null;
  }
  return first;
}

export function uploadContentLengthError(contentLengthHeader: string | null): string | null {
  if (!contentLengthHeader) {
    return null;
  }
  const length = Number(contentLengthHeader);
  if (!Number.isFinite(length) || length < 0) {
    return null;
  }
  if (length > IDENTIFY_MAX_FILE_BYTES + UPLOAD_CONTENT_LENGTH_SLACK_BYTES) {
    return IDENTIFY_FILE_TOO_LARGE_MESSAGE;
  }
  return null;
}

export function imageByteSizeError(size: number): string | null {
  if (size > IDENTIFY_MAX_FILE_BYTES) {
    return IDENTIFY_FILE_TOO_LARGE_MESSAGE;
  }
  return null;
}

export function inspectChatHistory(
  value: unknown,
): { ok: true } | { ok: false; message: string } {
  if (value == null) {
    return { ok: true };
  }
  if (!Array.isArray(value)) {
    return { ok: false, message: AI_HISTORY_INVALID_MESSAGE };
  }
  if (value.length > AI_MAX_HISTORY_MESSAGES) {
    return { ok: false, message: AI_HISTORY_TOO_LONG_MESSAGE };
  }

  let total = 0;
  for (const item of value) {
    if (!item || typeof item !== "object") {
      return { ok: false, message: AI_HISTORY_INVALID_MESSAGE };
    }
    const content = "content" in item ? item.content : null;
    if (typeof content !== "string") {
      return { ok: false, message: AI_HISTORY_INVALID_MESSAGE };
    }
    if (content.length > AI_MAX_HISTORY_MESSAGE_CHARS) {
      return { ok: false, message: AI_HISTORY_TOO_LONG_MESSAGE };
    }
    total += content.length;
  }

  if (total > AI_MAX_HISTORY_TOTAL_CHARS) {
    return { ok: false, message: AI_HISTORY_TOO_LONG_MESSAGE };
  }
  return { ok: true };
}

export function textFieldTooLong(value: string | null | undefined, maxChars: number): boolean {
  return typeof value === "string" && value.length > maxChars;
}

export function burstWindowStart(now: Date): Date {
  return new Date(Math.floor(now.getTime() / BURST_WINDOW_MS) * BURST_WINDOW_MS);
}

/** Midnight in Asia/Seoul for the calendar day that contains `now`. */
export function seoulDayStart(now: Date): Date {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (!year || !month || !day) {
    return burstWindowStart(now);
  }
  return new Date(`${year}-${month}-${day}T00:00:00+09:00`);
}

export class MemoryAiUsageStore {
  private counts = new Map<string, number>();

  consume(input: {
    subject: string;
    cost: number;
    now: Date;
    limits: AiQuotaLimits;
  }): { allowed: true } | { allowed: false; reason: "rate" | "daily" } {
    const burstKey = `${input.subject}|burst|${burstWindowStart(input.now).toISOString()}`;
    const dayKey = `${input.subject}|day|${seoulDayStart(input.now).toISOString()}`;
    const burstCount = this.counts.get(burstKey) ?? 0;
    const dayCount = this.counts.get(dayKey) ?? 0;

    if (burstCount + input.cost > input.limits.burst) {
      return { allowed: false, reason: "rate" };
    }
    if (dayCount + input.cost > input.limits.daily) {
      return { allowed: false, reason: "daily" };
    }

    this.counts.set(burstKey, burstCount + input.cost);
    this.counts.set(dayKey, dayCount + input.cost);
    return { allowed: true };
  }
}
