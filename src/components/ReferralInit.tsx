"use client";

import { useEffect } from "react";
import { useCoachStore } from "@/store/useCoachStore";

export function ReferralInit() {
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("ref")) {
      useCoachStore.getState().setReferralBanner(true);
      useCoachStore.getState().trackEvent("referral_open", { ref: p.get("ref") });
    }
  }, []);
  return null;
}
