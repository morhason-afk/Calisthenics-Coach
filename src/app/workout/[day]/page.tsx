"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { differenceInCalendarDays, format } from "date-fns";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DIFFICULTY_OPTIONS } from "@/lib/difficulty-rating";
import { buildPersonalizedPlan } from "@/lib/plan";
import {
  whatsAppShareUrl,
  workoutCompletionShareMessage,
} from "@/lib/whatsapp";
import {
  WORKOUT_VIDEO_POOLS,
  youtubeWorkoutTitle,
  youtubeWorkoutUrl,
} from "@/lib/youtube-workouts";
import { useCoachStore } from "@/store/useCoachStore";

function parseDay(d: string): Date {
  return new Date(d + "T12:00:00");
}

function todayKey(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export default function WorkoutDayPage() {
  const params = useParams();
  const router = useRouter();
  const day = Number.parseInt(String(params.day), 10);

  const profile = useCoachStore((s) => s.profile);
  const currentDay = useCoachStore((s) => s.currentDay);
  const lastCompletedDate = useCoachStore((s) => s.lastCompletedDate);
  const completeWorkout = useCoachStore((s) => s.completeWorkout);
  const canUseStreakSave = useCoachStore((s) => s.canUseStreakSave);
  const trackEvent = useCoachStore((s) => s.trackEvent);

  const [openedVideo, setOpenedVideo] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [difficultyRating, setDifficultyRating] = useState<number | null>(null);
  const [useSave, setUseSave] = useState(false);
  const [videoPools, setVideoPools] =
    useState<Record<string, readonly string[]>>(WORKOUT_VIDEO_POOLS);

  const plan = profile ? buildPersonalizedPlan(profile) : null;

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/workout-pools")
      .then((r) => r.json())
      .then((d: { pools?: Record<string, string[]> }) => {
        if (cancelled || !d.pools || typeof d.pools !== "object") return;
        setVideoPools(d.pools);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const videoUrl = useMemo(() => {
    if (Number.isNaN(day) || !profile) return "";
    return youtubeWorkoutUrl(
      day,
      profile.workoutDuration,
      profile.fitnessLevel,
      videoPools
    );
  }, [day, profile, videoPools]);

  const videoTitle = useMemo(() => {
    if (Number.isNaN(day) || !profile) return "";
    return youtubeWorkoutTitle(
      day,
      profile.workoutDuration,
      profile.fitnessLevel
    );
  }, [day, profile]);

  useEffect(() => {
    if (!profile || Number.isNaN(day)) {
      router.replace("/onboarding");
      return;
    }
    if (day !== currentDay) {
      router.replace("/dashboard");
    }
  }, [profile, day, currentDay, router]);

  const today = todayKey();
  const gapForSave =
    lastCompletedDate && lastCompletedDate !== today
      ? differenceInCalendarDays(parseDay(today), parseDay(lastCompletedDate))
      : 0;

  function openYouTube() {
    trackEvent("workout_started", { day, source: "youtube" });
    setOpenedVideo(true);
    window.open(videoUrl, "_blank", "noopener,noreferrer");
  }

  function onFinish(shareWhatsApp: boolean) {
    if (!profile || difficultyRating == null) return;
    const h = new Date().getHours();
    const { newBadges } = completeWorkout({
      programDay: day,
      effortRating: difficultyRating,
      hadPause: false,
      hour: h,
      useStreakSave: useSave && gapForSave > 1 && canUseStreakSave(),
    });
    const streak = useCoachStore.getState().streak;
    const siteUrl =
      typeof window !== "undefined" ? window.location.origin : "";
    if (shareWhatsApp && siteUrl) {
      const msg = workoutCompletionShareMessage({
        programDay: day,
        minutes: profile.workoutDuration,
        streak,
        siteUrl,
      });
      window.open(whatsAppShareUrl(msg), "_blank", "noopener,noreferrer");
    }
    const q =
      newBadges.length > 0
        ? `?earned=${encodeURIComponent(newBadges.join(","))}`
        : "";
    router.push(`/dashboard${q}`);
  }

  if (!profile || !plan || Number.isNaN(day)) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-50 dark:bg-black">
        <p className="text-sm text-zinc-500">Loading workout…</p>
      </div>
    );
  }

  if (day !== currentDay) {
    return null;
  }

  return (
    <div className="min-h-dvh bg-zinc-50 px-5 pb-24 pt-8 dark:bg-black">
      <div className="mx-auto flex max-w-lg flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-emerald-800 hover:underline dark:text-emerald-400"
          >
            ← Dashboard
          </Link>
          <p className="text-xs text-zinc-500">
            Day {day} · ~{profile.workoutDuration} min
          </p>
        </div>

        <Card className="space-y-4">
          {!showComplete ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                Follow-along
              </p>
              <h1 className="mt-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                {videoTitle}
              </h1>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Open the free YouTube workout in a new tab, train with the video,
                then come back and log your session.
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                Workout complete
              </p>
              <h1 className="mt-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                {videoTitle}
              </h1>
            </div>
          )}

          {!showComplete ? (
            <div className="flex flex-col gap-3">
              <Button className="w-full" onClick={openYouTube}>
                Open YouTube workout
              </Button>
              {openedVideo ? (
                <p className="text-center text-xs text-zinc-500">
                  When you’re finished, tap below.
                </p>
              ) : null}
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => setShowComplete(true)}
              >
                I finished — log workout
              </Button>
            </div>
          ) : (
            <div className="space-y-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Log your session
              </h2>
              <div className="space-y-2">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  How difficult was it?
                </span>
                <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                  {DIFFICULTY_OPTIONS.map((opt) => (
                    <button
                      key={opt.rating}
                      type="button"
                      onClick={() => setDifficultyRating(opt.rating)}
                      title={opt.label}
                      className={`flex min-h-[48px] min-w-[48px] flex-col items-center justify-center rounded-xl border-2 px-2 py-2 text-2xl transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                        difficultyRating === opt.rating
                          ? "border-emerald-600 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/40"
                          : "border-zinc-200 bg-white hover:border-emerald-300 dark:border-zinc-700 dark:bg-zinc-900"
                      }`}
                    >
                      <span aria-hidden>{opt.emoji}</span>
                      <span className="mt-0.5 max-w-[4.5rem] text-center text-[10px] font-medium leading-tight text-zinc-600 dark:text-zinc-400">
                        {opt.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              {gapForSave > 1 && canUseStreakSave() ? (
                <label className="flex items-start gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={useSave}
                    onChange={(e) => setUseSave(e.target.checked)}
                    className="mt-1"
                  />
                  <span>
                    Use my weekly streak save (keeps your streak after missed
                    days).
                  </span>
                </label>
              ) : null}
              <div className="flex flex-col gap-3 pt-1">
                <Button
                  className="w-full"
                  disabled={difficultyRating == null}
                  onClick={() => onFinish(false)}
                >
                  Mark as done
                </Button>
                <Button
                  variant="secondary"
                  className="w-full"
                  disabled={difficultyRating == null}
                  onClick={() => onFinish(true)}
                >
                  Done & share in WhatsApp
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
