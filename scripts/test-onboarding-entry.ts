import { resolvePostAuthPath } from "@/lib/onboarding";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  const mark = ok ? "ok" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

check(
  "new account opens onboarding",
  resolvePostAuthPath({
    userId: "user-new",
    tasteStatus: null,
    onboardingComplete: false,
  }) === "/onboarding",
);

check(
  "completed taste opens home",
  resolvePostAuthPath({
    userId: "user-done",
    tasteStatus: "completed",
    onboardingComplete: false,
  }) === "/home",
);

check(
  "skipped taste opens home",
  resolvePostAuthPath({
    userId: "user-skip",
    tasteStatus: "skipped",
    onboardingComplete: false,
  }) === "/home",
);

check(
  "older slide onboarding stays on home",
  resolvePostAuthPath({
    userId: "user-legacy",
    tasteStatus: null,
    onboardingComplete: true,
  }) === "/home",
);

check(
  "missing session still opens onboarding",
  resolvePostAuthPath({
    userId: null,
    tasteStatus: null,
    onboardingComplete: false,
  }) === "/onboarding",
);

const failed = tests.filter((test) => !test.ok);
if (failed.length > 0) {
  console.error(`${failed.length} failed`);
  process.exit(1);
}

console.log(`${tests.length} passed`);
