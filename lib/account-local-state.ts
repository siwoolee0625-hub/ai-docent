import { RECENTLY_VIEWED_KEY } from "@/lib/local-storage";
import { clearOnboardingComplete } from "@/lib/onboarding";

export function clearNormalAccountLocalState(userId?: string | null): void {
  if (typeof window === "undefined") {
    return;
  }

  clearOnboardingComplete(userId);

  try {
    window.localStorage.removeItem(RECENTLY_VIEWED_KEY);
  } catch {
    // Ignore storage access errors.
  }
}
