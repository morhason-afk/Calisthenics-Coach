"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useCoachStore } from "@/store/useCoachStore";

export function LandingActions() {
  const profile = useCoachStore((s) => s.profile);

  if (profile) {
    return (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link href="/dashboard" className="w-full sm:w-auto">
          <Button className="w-full shadow-lg shadow-emerald-600/20">
            Continue to dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Link href="/onboarding" className="w-full sm:w-auto">
        <Button className="w-full shadow-lg shadow-emerald-600/20">
          Start My 20-Min Plan
        </Button>
      </Link>
    </div>
  );
}
