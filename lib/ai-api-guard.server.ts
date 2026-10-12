import "server-only";

import { createHash } from "node:crypto";
import {
  AI_ACTION_COST,
  AI_QUOTA_LIMITS,
  type AiAction,
  type AiAudience,
  decisionFromQuotaOutcome,
  selectQuotaSubject,
  trustedClientIp,
  type QuotaStoreOutcome,
} from "@/lib/ai-api-guard";
import { AdminClientError, createAdminClient } from "@/lib/supabase/admin";
import { getRequestUser } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const IP_HASH_SALT_FALLBACK = "ai-docent-ai-usage";

export function aiJsonError(message: string, status: number) {
  const headers = new Headers();
  if (status === 429) {
    headers.set("Retry-After", "60");
  }
  return NextResponse.json({ error: message }, { status, headers });
}

export function clientIp(request: Request): string {
  return trustedClientIp({
    getHeader: (name) => request.headers.get(name),
    platform: process.env.VERCEL === "1" ? "vercel" : "other",
  });
}

export function hashClientIp(ip: string): string {
  const salt = process.env.AI_USAGE_IP_SALT?.trim() || IP_HASH_SALT_FALLBACK;
  return createHash("sha256").update(`${salt}\n${ip}`).digest("hex");
}

/**
 * App routes require the signed-in user from the Supabase session.
 * Demo routes stay anonymous and are keyed by a hash of the client IP.
 * Neither path reads a user id from the request body.
 */
export async function authorizeAiRequest(input: {
  request: Request;
  audience: AiAudience;
}): Promise<{ ok: true; subject: string } | { ok: false; response: NextResponse }> {
  if (input.audience === "app") {
    const user = await getRequestUser();
    const decision = selectQuotaSubject({
      audience: "app",
      verifiedUserId: user?.id ?? null,
      ipHash: "",
    });
    if (!decision.ok) {
      return { ok: false, response: aiJsonError(decision.message, decision.status) };
    }
    return { ok: true, subject: decision.subject };
  }

  const decision = selectQuotaSubject({
    audience: "demo",
    verifiedUserId: null,
    ipHash: hashClientIp(clientIp(input.request)),
  });
  if (!decision.ok) {
    return { ok: false, response: aiJsonError(decision.message, decision.status) };
  }
  return { ok: true, subject: decision.subject };
}

export async function enforceAiQuota(input: {
  subject: string;
  audience: AiAudience;
  action: AiAction;
  now?: Date;
}): Promise<{ ok: true } | { ok: false; response: NextResponse }> {
  const outcome = await readQuotaOutcome({
    subject: input.subject,
    cost: AI_ACTION_COST[input.action],
    now: input.now ?? new Date(),
    limits: AI_QUOTA_LIMITS[input.audience],
  });
  const decision = decisionFromQuotaOutcome(outcome);
  if (!decision.ok) {
    return { ok: false, response: aiJsonError(decision.message, decision.status) };
  }
  return { ok: true };
}

async function readQuotaOutcome(input: {
  subject: string;
  cost: number;
  now: Date;
  limits: { burst: number; daily: number };
}): Promise<QuotaStoreOutcome> {
  let admin;
  try {
    admin = createAdminClient();
  } catch (error) {
    const code = error instanceof AdminClientError ? error.message : "client-error";
    logQuotaFailure("quota-client", code);
    return { status: "error" };
  }

  const { data, error, status } = await admin.rpc("consume_ai_api_quota", {
    p_subject: input.subject,
    p_cost: input.cost,
    p_burst_limit: input.limits.burst,
    p_day_limit: input.limits.daily,
    p_now: input.now.toISOString(),
  });

  if (error) {
    const code = safeDiagnosticCode(error.code, "rpc-error");
    logQuotaFailure("quota-rpc", code, status, describeRpcError(error));
    return { status: "error" };
  }

  const parsed = parseQuotaRpc(data);
  if (!parsed) {
    logQuotaFailure("quota-parse", "bad-response", status);
    return { status: "error" };
  }
  return parsed;
}

function logQuotaFailure(
  step: string,
  code: string,
  status?: number,
  detail?: { errName: string; causeName: string; causeCode: string },
) {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const publicServiceKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  console.error(
    "[ai-api-guard]",
    `step=${step}`,
    `code=${safeDiagnosticCode(code, "n/a")}`,
    `http=${typeof status === "number" ? status : "n/a"}`,
    `errName=${detail?.errName ?? "n/a"}`,
    `causeName=${detail?.causeName ?? "n/a"}`,
    `causeCode=${detail?.causeCode ?? "n/a"}`,
    `serviceRole=${envPresence(serviceKey)}`,
    `serviceRoleKind=${keyKind(serviceKey)}`,
    `secretKey=${envPresence(secretKey)}`,
    `publicServiceRole=${envPresence(publicServiceKey)}`,
    `supabaseUrl=${envPresence(supabaseUrl)}`,
  );
}

function describeRpcError(error: {
  message?: string;
  details?: string;
}): { errName: string; causeName: string; causeCode: string } {
  const message = typeof error.message === "string" ? error.message : "";
  const details = typeof error.details === "string" ? error.details : "";
  return {
    errName: safeErrorName(message.match(/^([A-Za-z]*Error)\b/)?.[1]),
    causeName: safeErrorName(details.match(/Caused by:\s*([A-Za-z]*Error)\b/)?.[1]),
    causeCode: safeDiagnosticCode(details.match(/\(([A-Z][A-Z0-9_]{2,63})\)/)?.[1], "n/a"),
  };
}

function safeErrorName(value: string | undefined): string {
  return typeof value === "string" && /^[A-Za-z]{1,64}$/.test(value) ? value : "n/a";
}

function safeDiagnosticCode(value: unknown, fallback: string): string {
  return typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(value)
    ? value
    : fallback;
}

function envPresence(value: string | undefined): "present" | "missing" {
  return typeof value === "string" && value.trim() ? "present" : "missing";
}

function keyKind(value: string | undefined): "missing" | "legacy-jwt" | "secret" | "publishable" | "other" {
  const key = value?.trim() ?? "";
  if (!key) {
    return "missing";
  }
  if (key.startsWith("eyJ")) {
    return "legacy-jwt";
  }
  if (key.startsWith("sb_secret_")) {
    return "secret";
  }
  if (key.startsWith("sb_publishable_")) {
    return "publishable";
  }
  return "other";
}

function parseQuotaRpc(data: unknown): QuotaStoreOutcome | null {
  let record: unknown = data;
  if (typeof data === "string") {
    try {
      record = JSON.parse(data) as unknown;
    } catch {
      return null;
    }
  }
  if (!record || typeof record !== "object") {
    return null;
  }
  const allowed = "allowed" in record ? record.allowed : null;
  const reason = "reason" in record ? record.reason : null;
  if (allowed === true) {
    return { status: "ok", allowed: true };
  }
  if (allowed === false && reason === "daily") {
    return { status: "ok", allowed: false, reason: "daily" };
  }
  if (allowed === false && reason === "rate") {
    return { status: "ok", allowed: false, reason: "rate" };
  }
  return null;
}
