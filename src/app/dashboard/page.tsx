"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { differenceInCalendarDays, format } from "date-fns";
import { StartOverCard } from "@/components/StartOverCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getBadgeById, TOTAL_BADGES } from "@/lib/badge-definitions";
import { buildPersonalizedPlan } from "@/lib/plan";
import { reminderMessage, whatsAppShareUrl } from "@/lib/whatsapp";
import { useCoachStore } from "@/store/useCoachStore";

function DashboardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const profile = useCoachStore((s) => s.profile);
  const currentDay = useCoachStore((s) => s.currentDay);
  const streak = useCoachStore((s) => s.streak);
  const totalXp = useCoachStore((s) => s.totalXp);
  const badges = useCoachStore((s) => s.badges);
  const setReminderTime = useCoachStore((s) => s.setReminderTime);
  const canUseStreakSave = useCoachStore((s) => s.canUseStreakSave);
  const lastCompletedDate = useCoachStore((s) => s.lastCompletedDate);

  const [earnedDismissed, setEarnedDismissed] = useState(false);

  useEffect(() => {
    if (!profile) {
      router.replace("/onboarding");
    }
  }, [profile, router]);

  const earnedParam = searchParams.get("earned");
  const earnedIds = earnedParam?.split(",").filter(Boolean) ?? [];
  const showEarned = earnedIds.length > 0 && !earnedDismissed;

  const plan = profile ? buildPersonalizedPlan(profile) : null;

  const reminderLink = useMemo(() => {
    if (!profile || !plan) return "#";
    const label = currentDay % 2 === 1 ? "Workout A" : "Workout B";
    const msg = reminderMessage({
      day: currentDay,
      label,
      minutes: profile.workoutDuration,
      streak,
    });
    return whatsAppShareUrl(msg);
  }, [profile, plan, currentDay, streak]);

  if (!profile || !plan) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-50 dark:bg-black">
        <p className="text-sm text-zinc-500">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-zinc-50 px-5 pb-16 pt-8 dark:bg-black">
      <div className="mx-auto flex max-w-lg flex-col gap-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
              Today
            </p>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              Day {Math.min(currentDay, 30)} of 30
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {totalXp} XP · {streak} day streak
            </p>
          </div>
        </header>

        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Today’s session
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {profile.workoutDuration} min · YouTube follow-along ·{" "}
                {plan.variant === "A" ? "A" : "B"} pattern
              </p>
            </div>
            {currentDay <= 30 ? (
              <Link href={`/workout/${currentDay}`}>
                <Button>Start workout</Button>
              </Link>
            ) : (
              <span className="text-sm font-medium text-zinc-500">
                Program done
              </span>
            )}
          </div>
          {currentDay > 30 ? (
            <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
              Program complete — keep the streak going for meta badges.
            </p>
          ) : null}
        </Card>

        <Card className="space-y-3">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            WhatsApp reminder
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-500">
            Pick a time — open the link at that time to nudge yourself (server
            scheduling is a backend add-on).
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="time"
              value={profile.reminderTime || "09:00"}
              onChange={(e) => setReminderTime(e.target.value)}
              className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
            <a
              href={reminderLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
            >
              Open WhatsApp message
            </a>
          </div>
        </Card>

        {lastCompletedDate &&
        canUseStreakSave() &&
        (() => {
          const today = format(new Date(), "yyyy-MM-dd");
          if (lastCompletedDate === today) return false;
          const gap = differenceInCalendarDays(
            new Date(today + "T12:00:00"),
            new Date(lastCompletedDate + "T12:00:00")
          );
          return gap > 1;
        })() ? (
          <Card className="border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/30">
            <p className="text-sm text-amber-950 dark:text-amber-100">
              Streak at risk after missed days — use your weekly save when you
              finish your next workout (checkbox on the complete screen).
            </p>
          </Card>
        ) : null}

        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Badges
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Collect colored shields for streaks, milestones, and effort.
            </p>
          </div>
          <Link href="/badges" className="w-full shrink-0 sm:w-auto">
            <Button variant="secondary" className="w-full sm:min-w-[9rem]">
              Badges {badges.length}/{TOTAL_BADGES}
            </Button>
          </Link>
        </Card>

        <StartOverCard />

        {showEarned ? (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
            <Card className="max-h-[80vh] w-full max-w-md overflow-y-auto">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                New badges
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
                {earnedIds.map((id) => (
                  <li key={id}>🏅 {getBadgeById(id)?.name ?? id}</li>
                ))}
              </ul>
              <Button
                className="mt-4 w-full"
                onClick={() => {
                  setEarnedDismissed(true);
                  router.replace("/dashboard", { scroll: false });
                }}
              >
                Nice
              </Button>
            </Card>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-zinc-50 dark:bg-black">
          <p className="text-sm text-zinc-500">Loading…</p>
        </div>
      }
    >
      <DashboardInner />
    </Suspense>
  );
}
