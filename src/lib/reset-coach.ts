import { clearOnboardingDraft } from "@/lib/onboarding-draft";

/** Clears session-only coach data (dev verification code, in-progress survey draft). */
export function clearCoachAuxiliaryStorage(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem("coach_dev_code");
    sessionStorage.removeItem("coach_wa_verify_url");
  } catch {
    /* ignore */
  }
  clearOnboardingDraft();
}
