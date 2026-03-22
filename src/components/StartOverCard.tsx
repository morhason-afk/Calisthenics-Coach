"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { clearCoachAuxiliaryStorage } from "@/lib/reset-coach";
import { useCoachStore } from "@/store/useCoachStore";

export function StartOverCard() {
  const router = useRouter();
  const resetAll = useCoachStore((s) => s.resetAll);
  const trackEvent = useCoachStore((s) => s.trackEvent);

  function handleStartOver() {
    if (
      !window.confirm(
        "Reset everything? Your profile, day progress, streak, XP, and badges will be cleared. You’ll retake the survey and start from day 1."
      )
    ) {
      return;
    }
    trackEvent("coach_full_reset", {});
    clearCoachAuxiliaryStorage();
    resetAll();
    router.push("/onboarding");
  }

  return (
    <Card className="space-y-3 border-zinc-200 dark:border-zinc-800">
      <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
        Start over
      </h2>
      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        Clear your saved plan and answer the survey again with new choices. Your
        program restarts from day 1.
      </p>
      <Button
        variant="secondary"
        className="w-full border-red-200 text-red-800 hover:bg-red-50 dark:border-red-900/50 dark:text-red-300 dark:hover:bg-red-950/30"
        onClick={handleStartOver}
      >
        Reset & retake survey
      </Button>
    </Card>
  );
}
