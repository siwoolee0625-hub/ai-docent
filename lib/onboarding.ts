/**
 * First-time onboarding, stored per authenticated user in this browser.
 *
 * Taste Starter completion and skip live on the account
 * (`taste_starter_status`). A completed or skipped account goes to `/home`
 * on the next login. A browser that already finished the older slide
 * onboarding also stays on `/home`, so existing sessions are not sent back
 * through taste selection.
 *
 * `/home` never redirects here, so an already-open session is not trapped.
 * Logout does not clear this key.
 *
 * Development reset (browser console):
 *   localStorage.removeItem(`ai-docent-onboarding-v1-complete:${userId}`)
 */
import { isTasteStarterStatus, type TasteStarterStatus } from "@/lib/taste-starter";

export const ONBOARDING_COMPLETE_KEY_PREFIX = "ai-docent-onboarding-v1-complete";
const LEGACY_ONBOARDING_COMPLETE_KEY = "ai-docent-onboarding-v1-complete";

export function onboardingCompleteStorageKey(userId: string): string {
  return `${ONBOARDING_COMPLETE_KEY_PREFIX}:${userId}`;
}

export function hasCompletedOnboarding(userId: string): boolean {
  if (typeof window === "undefined" || !userId) {
    return false;
  }

  forgetLegacyOnboardingKey();

  try {
    return (
      window.localStorage.getItem(onboardingCompleteStorageKey(userId)) !== null
    );
  } catch {
    return false;
  }
}

export function markOnboardingComplete(userId: string): void {
  if (typeof window === "undefined" || !userId) {
    return;
  }

  forgetLegacyOnboardingKey();

  try {
    window.localStorage.setItem(onboardingCompleteStorageKey(userId), "1");
  } catch {
    // Private mode / quota: still continue into the app.
  }
}

export function resolvePostAuthPath(input: {
  userId: string | null | undefined;
  tasteStatus: TasteStarterStatus | null;
  onboardingComplete: boolean;
}): "/onboarding" | "/home" {
  if (input.tasteStatus === "completed" || input.tasteStatus === "skipped") {
    return "/home";
  }
  if (input.userId && input.onboardingComplete) {
    return "/home";
  }
  return "/onboarding";
}

export function getPostAuthPath(
  userId: string | null | undefined,
  tasteStatus?: unknown,
): "/onboarding" | "/home" {
  return resolvePostAuthPath({
    userId,
    tasteStatus: isTasteStarterStatus(tasteStatus) ? tasteStatus : null,
    onboardingComplete: Boolean(userId) && hasCompletedOnboarding(userId ?? ""),
  });
}

export function clearOnboardingComplete(userId?: string | null): void {
  if (typeof window === "undefined") {
    return;
  }

  forgetLegacyOnboardingKey();

  if (!userId) {
    return;
  }

  try {
    window.localStorage.removeItem(onboardingCompleteStorageKey(userId));
  } catch {
    // Ignore storage access errors.
  }
}

function forgetLegacyOnboardingKey(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(LEGACY_ONBOARDING_COMPLETE_KEY);
  } catch {
    // Ignore storage access errors.
  }
}
