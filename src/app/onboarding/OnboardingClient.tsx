"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buildScheduledIsoDays } from "@/lib/plan";
import {
  clearOnboardingDraft,
  loadOnboardingDraft,
  saveOnboardingDraft,
} from "@/lib/onboarding-draft";
import { normalizePhoneDigits } from "@/lib/phone";
import type { AgeRange, FitnessLevel, GenderOption, Goal } from "@/lib/types";
import { useCoachStore } from "@/store/useCoachStore";

const WA_URL_KEY = "coach_wa_verify_url";

const GENDER_CHOICES: { value: GenderOption | ""; label: string }[] = [
  { value: "", label: "Choose (optional)" },
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "non_binary", label: "Non-binary" },
  {
    value: "prefer_not_to_say",
    label: "I don't want to state my gender",
  },
  { value: "other", label: "Other" },
];

const STEPS = 5;

export function OnboardingClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setPendingSurvey = useCoachStore((s) => s.setPendingSurvey);
  const trackEvent = useCoachStore((s) => s.trackEvent);

  const refFromUrl = searchParams.get("ref");

  const [draftReady, setDraftReady] = useState(false);
  const [step, setStep] = useState(1);
  const [ageRange, setAgeRange] = useState<AgeRange>("25-34");
  const [gender, setGender] = useState<GenderOption | "">("");
  const [sendError, setSendError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [goal, setGoal] = useState<Goal>("stay_active");
  const [workoutsPerWeek, setWorkoutsPerWeek] = useState(3);
  const [workoutDuration, setWorkoutDuration] = useState<10 | 15 | 20>(20);
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>("beginner");
  const [phone, setPhone] = useState("");

  useLayoutEffect(() => {
    const d = loadOnboardingDraft(STEPS);
    if (d) {
      setStep(d.step);
      setAgeRange(d.ageRange);
      setGender(d.gender);
      setGoal(d.goal);
      setWorkoutsPerWeek(d.workoutsPerWeek);
      setWorkoutDuration(d.workoutDuration);
      setFitnessLevel(d.fitnessLevel);
      setPhone(d.phone ?? "");
    }
    setDraftReady(true);
  }, []);

  useEffect(() => {
    if (!draftReady) return;
    saveOnboardingDraft({
      step,
      ageRange,
      gender,
      goal,
      workoutsPerWeek,
      workoutDuration,
      fitnessLevel,
      phone,
    });
  }, [
    draftReady,
    step,
    ageRange,
    gender,
    goal,
    workoutsPerWeek,
    workoutDuration,
    fitnessLevel,
    phone,
  ]);

  useEffect(() => {
    trackEvent("onboarding_started", { ref: refFromUrl });
  }, [trackEvent, refFromUrl]);

  useEffect(() => {
    trackEvent("survey_step", { step });
  }, [step, trackEvent]);

  function next() {
    if (step < STEPS) setStep((s) => s + 1);
  }

  function back() {
    if (step > 1) setStep((s) => s - 1);
  }

  async function submit() {
    const normalized = normalizePhoneDigits(phone);
    if (!normalized) {
      return;
    }
    setSendError(null);
    trackEvent("survey_completed", {});
    const scheduledIsoDays = buildScheduledIsoDays(workoutsPerWeek);
    setPendingSurvey({
      phone: normalized,
      ageRange,
      gender: gender || undefined,
      goal,
      workoutsPerWeek,
      workoutDuration,
      fitnessLevel,
      scheduledIsoDays,
    });
    setSending(true);
    try {
      const res = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: normalized }),
      });
      const data = (await res.json()) as {
        error?: string;
        whatsappUrl?: string;
      };
      if (!res.ok) {
        setSendError(data.error ?? "Could not start WhatsApp verification.");
        return;
      }
      if (typeof window !== "undefined" && data.whatsappUrl) {
        sessionStorage.setItem(WA_URL_KEY, data.whatsappUrl);
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
      clearOnboardingDraft();
      trackEvent("phone_submitted", { phone: normalized });
      router.push(`/verify-email?phone=${encodeURIComponent(normalized)}`);
    } finally {
      setSending(false);
    }
  }

  if (!draftReady) {
    return (
      <div className="min-h-dvh bg-zinc-50 px-5 py-10 dark:bg-black">
        <div className="mx-auto flex max-w-lg flex-col gap-6">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Restoring your answers…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-zinc-50 px-5 py-10 dark:bg-black">
      <div className="mx-auto flex max-w-lg flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="text-sm font-medium text-emerald-800 hover:underline dark:text-emerald-400"
          >
            ← Home
          </Link>
          <p className="text-xs text-zinc-500">
            Step {step} of {STEPS}
          </p>
        </div>

        {refFromUrl ? (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
            Your friend challenged you 👀 — let’s build your plan.
          </p>
        ) : null}

        <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all"
            style={{ width: `${(step / STEPS) * 100}%` }}
          />
        </div>

        <Card className="space-y-6">
          {step === 1 && (
            <>
              <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                Basic info
              </h1>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Age range
                </span>
                <select
                  value={ageRange}
                  onChange={(e) => setAgeRange(e.target.value as AgeRange)}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                >
                  {(
                    ["18-24", "25-34", "35-44", "45-54", "55+"] as AgeRange[]
                  ).map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Gender (optional)
                </span>
                <select
                  value={gender}
                  onChange={(e) =>
                    setGender(e.target.value as GenderOption | "")
                  }
                  className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                >
                  {GENDER_CHOICES.map((g) => (
                    <option key={g.value || "__empty"} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                Your goal
              </h1>
              <div className="grid gap-3">
                {(
                  [
                    ["lose_weight", "Lose weight"],
                    ["build_muscle", "Build muscle"],
                    ["stay_active", "Stay active"],
                    ["endurance", "Improve endurance"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setGoal(value)}
                    className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                      goal === value
                        ? "border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100"
                        : "border-zinc-200 bg-white text-zinc-800 hover:border-emerald-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                Commitment
              </h1>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Workouts per week
                </span>
                <input
                  type="range"
                  min={2}
                  max={5}
                  value={workoutsPerWeek}
                  onChange={(e) =>
                    setWorkoutsPerWeek(Number.parseInt(e.target.value, 10))
                  }
                  className="w-full"
                />
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {workoutsPerWeek} sessions / week
                </p>
              </label>
              <div className="space-y-2">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Time per session
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {([10, 15, 20] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setWorkoutDuration(m)}
                      className={`rounded-xl border px-3 py-3 text-sm font-semibold ${
                        workoutDuration === m
                          ? "border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100"
                          : "border-zinc-200 bg-white text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                      }`}
                    >
                      {m} min
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                Fitness level
              </h1>
              <div className="grid gap-3">
                {(
                  [
                    ["beginner", "Beginner"],
                    ["some", "Some experience"],
                    ["intermediate", "Intermediate"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFitnessLevel(value)}
                    className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                      fitnessLevel === value
                        ? "border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100"
                        : "border-zinc-200 bg-white text-zinc-800 hover:border-emerald-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                WhatsApp number
              </h1>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Enter the WhatsApp number where you’ll receive your
                verification code. We’ll open WhatsApp with a draft message to
                your number — confirm the code here to unlock your plan.
              </p>
              {sendError ? (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {sendError}
                </p>
              ) : null}
              <label className="block space-y-2">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Mobile (with country code)
                </span>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 123 4567"
                  className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                />
              </label>
            </>
          )}

          <div className="flex gap-3 pt-2">
            {step > 1 ? (
              <Button variant="secondary" className="flex-1" onClick={back}>
                Back
              </Button>
            ) : (
              <span className="flex-1" />
            )}
            {step < STEPS ? (
              <Button className="flex-1" onClick={next}>
                Continue
              </Button>
            ) : (
              <Button
                className="flex-1"
                onClick={() => void submit()}
                disabled={sending || !normalizePhoneDigits(phone)}
              >
                {sending ? "Opening WhatsApp…" : "Open WhatsApp & continue"}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
