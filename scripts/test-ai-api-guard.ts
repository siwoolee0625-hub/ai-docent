import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCENT_RECENT_MESSAGE_LIMIT } from "@/lib/docent-chat";
import { DEMO_AI_ROUTES, APP_AI_ROUTES } from "@/lib/ai-api-paths";
import {
  AI_ACTION_COST,
  AI_AUTH_REQUIRED_MESSAGE,
  AI_DAILY_QUOTA_MESSAGE,
  AI_HISTORY_TOO_LONG_MESSAGE,
  AI_MAX_HISTORY_MESSAGES,
  AI_QUOTA_LIMITS,
  AI_QUOTA_UNAVAILABLE_MESSAGE,
  AI_RATE_LIMIT_MESSAGE,
  isQuotaSubject,
  MemoryAiUsageStore,
  decisionFromQuotaOutcome,
  imageByteSizeError,
  inspectChatHistory,
  selectQuotaSubject,
  seoulDayStart,
  userAiUsageSubject,
  trustedClientIp,
  uploadContentLengthError,
} from "@/lib/ai-api-guard";
import { IDENTIFY_FILE_TOO_LARGE_MESSAGE, IDENTIFY_MAX_FILE_BYTES } from "@/lib/artwork-identify-upload";
import {
  DOCENT_MAX_OUTPUT_TOKENS,
  EXPLAIN_FOLLOWUP_MAX_OUTPUT_TOKENS,
  EXPLAIN_VISUAL_MAX_OUTPUT_TOKENS,
  IDENTIFY_MAX_OUTPUT_TOKENS,
  IDENTIFY_SIMILAR_RERANK_MAX_OUTPUT_TOKENS,
  IDENTIFY_VERIFY_COMPARE_MAX_OUTPUT_TOKENS,
  IDENTIFY_VERIFY_SHORTLIST_MAX_OUTPUT_TOKENS,
} from "@/lib/ai-token-limits";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];
const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const NOW = new Date("2026-10-10T02:00:00.000Z");

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  const mark = ok ? "ok" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function readProjectFile(relativePath: string) {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

const authenticated = selectQuotaSubject({
  audience: "app",
  verifiedUserId: USER_A,
  clientSuppliedUserId: USER_B,
  ipHash: "ignored",
});
check(
  "authenticated request uses the verified session",
  authenticated.ok === true && authenticated.ok && authenticated.subject === `user:${USER_A}`,
);

const unauthenticated = selectQuotaSubject({
  audience: "app",
  verifiedUserId: null,
  clientSuppliedUserId: USER_B,
  ipHash: "abc",
});
check(
  "unauthenticated app request is rejected",
  unauthenticated.ok === false &&
    !unauthenticated.ok &&
    unauthenticated.status === 401 &&
    unauthenticated.message === AI_AUTH_REQUIRED_MESSAGE &&
    !("subject" in unauthenticated),
);
check(
  "client supplied user id is ignored",
  authenticated.ok === true &&
    authenticated.ok &&
    !authenticated.subject.includes(USER_B),
);

const demoAccess = selectQuotaSubject({
  audience: "demo",
  verifiedUserId: null,
  clientSuppliedUserId: USER_A,
  ipHash: "abc123",
});
check(
  "demo request does not require a session",
  demoAccess.ok === true && demoAccess.ok && demoAccess.subject === "ip:abc123",
);

const rateStore = new MemoryAiUsageStore();
const rateLimits = { burst: 4, daily: 100 };
const first = rateStore.consume({
  subject: `user:${USER_A}`,
  cost: 4,
  now: NOW,
  limits: rateLimits,
});
const second = rateStore.consume({
  subject: `user:${USER_A}`,
  cost: 1,
  now: NOW,
  limits: rateLimits,
});
const rateDecision = decisionFromQuotaOutcome(
  second.allowed ? { status: "ok", allowed: true } : { status: "ok", allowed: false, reason: second.reason },
);
check("request inside the burst limit is allowed", first.allowed === true);
check(
  "rate limit exceeded",
  second.allowed === false &&
    !second.allowed &&
    second.reason === "rate" &&
    rateDecision.ok === false &&
    !rateDecision.ok &&
    rateDecision.status === 429 &&
    rateDecision.message === AI_RATE_LIMIT_MESSAGE,
);

const dailyStore = new MemoryAiUsageStore();
const dailyLimits = { burst: 100, daily: 6 };
const dailyFirst = dailyStore.consume({
  subject: `user:${USER_A}`,
  cost: 4,
  now: NOW,
  limits: dailyLimits,
});
const dailySecond = dailyStore.consume({
  subject: `user:${USER_A}`,
  cost: 4,
  now: NOW,
  limits: dailyLimits,
});
const dailyDecision = decisionFromQuotaOutcome(
  dailySecond.allowed
    ? { status: "ok", allowed: true }
    : { status: "ok", allowed: false, reason: dailySecond.reason },
);
check("request inside the daily quota is allowed", dailyFirst.allowed === true);
check(
  "daily quota exceeded",
  dailySecond.allowed === false &&
    !dailySecond.allowed &&
    dailySecond.reason === "daily" &&
    dailyDecision.ok === false &&
    !dailyDecision.ok &&
    dailyDecision.status === 429 &&
    dailyDecision.message === AI_DAILY_QUOTA_MESSAGE,
);

const nextDay = dailyStore.consume({
  subject: `user:${USER_A}`,
  cost: 4,
  now: new Date("2026-10-10T15:30:00.000Z"),
  limits: dailyLimits,
});
check(
  "daily quota resets on the next Seoul day",
  seoulDayStart(NOW).toISOString() === "2026-10-09T15:00:00.000Z" &&
    seoulDayStart(new Date("2026-10-10T15:30:00.000Z")).toISOString() ===
      "2026-10-10T15:00:00.000Z" &&
    nextDay.allowed === true,
);

const separate = new MemoryAiUsageStore();
separate.consume({
  subject: `user:${USER_A}`,
  cost: 4,
  now: NOW,
  limits: rateLimits,
});
const otherUser = separate.consume({
  subject: `user:${USER_B}`,
  cost: 4,
  now: NOW,
  limits: rateLimits,
});
check("users do not share a quota bucket", otherUser.allowed === true);

check(
  "oversized image is rejected",
  imageByteSizeError(IDENTIFY_MAX_FILE_BYTES + 1) === IDENTIFY_FILE_TOO_LARGE_MESSAGE &&
    imageByteSizeError(IDENTIFY_MAX_FILE_BYTES) === null &&
    uploadContentLengthError(String(IDENTIFY_MAX_FILE_BYTES + 300 * 1024)) ===
      IDENTIFY_FILE_TOO_LARGE_MESSAGE,
);

const history = Array.from({ length: AI_MAX_HISTORY_MESSAGES + 1 }, () => ({
  role: "user",
  content: "이 작품의 구도를 알려 주세요.",
}));
const historyResult = inspectChatHistory(history);
check(
  "excessive chat history is rejected",
  historyResult.ok === false &&
    !historyResult.ok &&
    historyResult.message === AI_HISTORY_TOO_LONG_MESSAGE,
);
check(
  "normal chat history is accepted",
  inspectChatHistory(history.slice(0, AI_MAX_HISTORY_MESSAGES)).ok === true &&
    AI_MAX_HISTORY_MESSAGES === DOCENT_RECENT_MESSAGE_LIMIT,
);

const unavailable = decisionFromQuotaOutcome({ status: "unavailable" });
const storeError = decisionFromQuotaOutcome({ status: "error" });
check(
  "missing quota store blocks the request",
  unavailable.ok === false &&
    !unavailable.ok &&
    unavailable.status === 503 &&
    unavailable.message === AI_QUOTA_UNAVAILABLE_MESSAGE,
);
check(
  "quota store errors stop the request",
  storeError.ok === false &&
    !storeError.ok &&
    storeError.status === 503 &&
    storeError.message === AI_QUOTA_UNAVAILABLE_MESSAGE,
);

const ipHash = "ab".repeat(32);
const demoSubject = selectQuotaSubject({
  audience: "demo",
  verifiedUserId: null,
  ipHash,
});
check(
  "demo and app subjects stay separate",
  authenticated.ok === true &&
    demoSubject.ok === true &&
    authenticated.ok &&
    demoSubject.ok &&
    authenticated.subject.startsWith("user:") &&
    demoSubject.subject.startsWith("ip:") &&
    authenticated.subject !== demoSubject.subject &&
    isQuotaSubject(authenticated.subject) &&
    isQuotaSubject(demoSubject.subject),
);

const spoofedHeaders = (name: string) => {
  if (name === "x-forwarded-for") return "1.1.1.1, 2.2.2.2";
  if (name === "x-vercel-forwarded-for") return "9.9.9.9";
  if (name === "x-real-ip") return "8.8.8.8";
  return null;
};
check(
  "off-platform demo identity ignores client IP headers",
  trustedClientIp({ getHeader: spoofedHeaders, platform: "other" }) === "untrusted",
);
check(
  "vercel demo identity uses the platform IP and ignores x-forwarded-for",
  trustedClientIp({ getHeader: spoofedHeaders, platform: "vercel" }) === "9.9.9.9",
);

check(
  "output token caps stay bounded",
  IDENTIFY_MAX_OUTPUT_TOKENS === 1600 &&
    DOCENT_MAX_OUTPUT_TOKENS === 500 &&
    EXPLAIN_VISUAL_MAX_OUTPUT_TOKENS === 2200 &&
    EXPLAIN_FOLLOWUP_MAX_OUTPUT_TOKENS === 2000 &&
    IDENTIFY_SIMILAR_RERANK_MAX_OUTPUT_TOKENS === 280 &&
    IDENTIFY_VERIFY_SHORTLIST_MAX_OUTPUT_TOKENS === 180 &&
    IDENTIFY_VERIFY_COMPARE_MAX_OUTPUT_TOKENS === 200 &&
    AI_ACTION_COST.identify > AI_ACTION_COST.chat &&
    AI_QUOTA_LIMITS.demo.daily < AI_QUOTA_LIMITS.app.daily,
);

const demoScan = readProjectFile("components/demo/DemoScanView.tsx");
const demoChat = readProjectFile("components/demo/DemoDocentChat.tsx");
const appScan = readProjectFile("components/ScanView.tsx");
const appChat = readProjectFile("components/DocentChat.tsx");
const publicIdentify = readProjectFile("app/api/artworks/identify/route.ts");
const publicSimilar = readProjectFile("app/api/artworks/identify/similar/route.ts");
const publicExplain = readProjectFile("app/api/artworks/identify/explain/route.ts");
const publicChat = readProjectFile("app/api/docent/chat/route.ts");
const appIdentify = readProjectFile("app/api/app/artworks/identify/route.ts");
const appSimilar = readProjectFile("app/api/app/artworks/identify/similar/route.ts");
const appExplain = readProjectFile("app/api/app/artworks/identify/explain/route.ts");
const appChatRoute = readProjectFile("app/api/app/docent/chat/route.ts");

check(
  "demo scan still calls the public identify routes",
  demoScan.includes(`fetch("${DEMO_AI_ROUTES.identify}"`) &&
    demoScan.includes(`fetch("${DEMO_AI_ROUTES.similar}"`) &&
    demoScan.includes(`fetch("${DEMO_AI_ROUTES.explain}"`) &&
    !demoScan.includes("/api/app/"),
);
check(
  "demo chat still calls the public docent route",
  demoChat.includes(`fetch("${DEMO_AI_ROUTES.chat}"`) && !demoChat.includes("/api/app/"),
);
check(
  "normal app calls the authenticated routes",
  appScan.includes("APP_AI_ROUTES.identify") &&
    appScan.includes("APP_AI_ROUTES.similar") &&
    appScan.includes("APP_AI_ROUTES.explain") &&
    appChat.includes("APP_AI_ROUTES.chat") &&
    !appScan.includes('fetch("/api/artworks/identify"') &&
    !appChat.includes('fetch("/api/docent/chat"'),
);
check(
  "public routes stay on the demo audience",
  publicIdentify.includes('"demo"') &&
    publicSimilar.includes('"demo"') &&
    publicExplain.includes('"demo"') &&
    publicChat.includes('"demo"'),
);
check(
  "usage deletion subject is only that signed-in user",
  userAiUsageSubject(USER_A) === `user:${USER_A}` &&
    userAiUsageSubject(USER_B) === `user:${USER_B}` &&
    userAiUsageSubject(USER_A) !== userAiUsageSubject(USER_B) &&
    userAiUsageSubject(`ip:${"ab".repeat(32)}`) === null &&
    userAiUsageSubject("not-a-user") === null,
);

const deletionSource = readProjectFile("lib/account-deletion.server.ts");
const deletionSql = readProjectFile(
  "supabase/migrations/20261010_ai_api_usage_delete_for_user.sql",
);
check(
  "account deletion calls the user-scoped usage rpc and stops on failure",
  deletionSource.includes('rpc("delete_ai_api_usage_for_user"') &&
    deletionSource.includes("p_user_id: userId") &&
    deletionSource.includes('throw new AccountDeletionError("usage")') &&
    !deletionSource.includes('from("ai_api_usage")'),
);
check(
  "usage deletion sql matches one user subject and not demo rows",
  deletionSql.includes("lower(subject) = 'user:' || lower(p_user_id::text)") &&
    deletionSql.includes("grant execute on function public.delete_ai_api_usage_for_user(uuid)") &&
    deletionSql.includes("to service_role") &&
    deletionSql.includes("revoke all on function public.delete_ai_api_usage_for_user(uuid)") &&
    !deletionSql.includes("like 'user:%'") &&
    !deletionSql.includes("like 'ip:%'"),
);

check(
  "app routes require the app audience",
  appIdentify.includes('"app"') &&
    appSimilar.includes('"app"') &&
    appExplain.includes('"app"') &&
    appChatRoute.includes('"app"') &&
    APP_AI_ROUTES.identify === "/api/app/artworks/identify" &&
    APP_AI_ROUTES.chat === "/api/app/docent/chat",
);

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
