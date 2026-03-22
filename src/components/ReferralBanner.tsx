"use client";

import { useCoachStore } from "@/store/useCoachStore";

export function ReferralBanner() {
  const show = useCoachStore((s) => s.referralBanner);
  if (!show) return null;
  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
      Your friend challenged you 👀 — show up today and keep the streak alive.
    </div>
  );
}
