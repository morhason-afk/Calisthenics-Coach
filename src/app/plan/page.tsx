"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { StartOverCard } from "@/components/StartOverCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buildPersonalizedPlan } from "@/lib/plan";
import { useCoachStore } from "@/store/useCoachStore";

export default function PlanPage() {
  const router = useRouter();
  const profile = useCoachStore((s) => s.profile);
  const trackEvent = useCoachStore((s) => s.trackEvent);

  useEffect(() => {
    if (!profile) {
      router.replace("/onboarding");
      return;
    }
    trackEvent("plan_viewed", {});
  }, [profile, router, trackEvent]);

  if (!profile) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-50 dark:bg-black">
        <p className="text-sm text-zinc-500">Redirecting…</p>
      </div>
    );
  }

  const plan = buildPersonalizedPlan(profile);

  return (
    <div className="min-h-dvh bg-gradient-to-b from-emerald-50 to-white px-5 py-10 dark:from-zinc-950 dark:to-black">
      <div className="mx-auto flex max-w-lg flex-col gap-6">
        <header className="space-y-2 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
            Your plan
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            30-day structure
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Variant {plan.variant} · Rest {plan.restSeconds}s between sets
          </p>
        </header>

        <Card className="space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Weekly rhythm
          </h2>
          <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
            {plan.weeklyStructure.map((line) => (
              <li key={line} className="flex gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                {line}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Intensity
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {plan.intensity}
          </p>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Coach tone
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {plan.tone}
          </p>
        </Card>

        <StartOverCard />

        <Link href="/dashboard" className="w-full">
          <Button className="w-full">Start Day 1</Button>
        </Link>
      </div>
    </div>
  );
}
