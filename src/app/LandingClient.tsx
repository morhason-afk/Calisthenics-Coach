"use client";

import { useEffect } from "react";
import { clearOnboardingDraft } from "@/lib/onboarding-draft";
import { useCoachStore } from "@/store/useCoachStore";

export function LandingClient() {
  const trackEvent = useCoachStore((s) => s.trackEvent);

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      const nav = performance.getEntriesByType(
        "navigation"
      )[0] as PerformanceNavigationTiming | undefined;
      if (nav?.type === "reload") {
        clearOnboardingDraft();
      }
    }
    trackEvent("landing_view", { path: "/" });
  }, [trackEvent]);

  return null;
}
