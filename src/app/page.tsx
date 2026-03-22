import { ReferralBanner } from "@/components/ReferralBanner";
import { ReferralInit } from "@/components/ReferralInit";
import { Card } from "@/components/ui/Card";
import { LandingActions } from "./LandingActions";
import { LandingClient } from "./LandingClient";

export default function Home() {
  return (
    <>
      <ReferralInit />
      <ReferralBanner />
      <div className="relative flex min-h-dvh flex-col bg-gradient-to-b from-emerald-50 via-white to-zinc-50 dark:from-zinc-950 dark:via-zinc-950 dark:to-black">
        <LandingClient />
        <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-10 px-5 pb-16 pt-10 sm:max-w-2xl sm:px-8">
          <header className="space-y-4 text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
              30-day habit engine
            </p>
            <h1 className="text-balance text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
              20-Min Calisthenics Coach
            </h1>
            <p className="text-pretty text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              A personalized, gamified plan that fits your day — streaks, XP,
              badges, and WhatsApp nudges so you actually come back tomorrow.
            </p>
          </header>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="space-y-2">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Adaptive plan
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Goals, schedule, and level shape intensity and rest times.
              </p>
            </Card>
            <Card className="space-y-2">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Habit + reward
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                XP multipliers, streak saves, and badges you can share.
              </p>
            </Card>
          </div>

          <LandingActions />

          <p className="text-center text-xs text-zinc-500 dark:text-zinc-500 sm:text-left">
            WhatsApp links open your chat app — daily server reminders need a
            connected provider in production.
          </p>
        </main>
      </div>
    </>
  );
}
