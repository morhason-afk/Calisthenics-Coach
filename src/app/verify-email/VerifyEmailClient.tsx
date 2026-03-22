"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { normalizePhoneDigits } from "@/lib/phone";
import { useCoachStore } from "@/store/useCoachStore";

const WA_URL_KEY = "coach_wa_verify_url";

export function VerifyEmailClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const phoneParam = searchParams.get("phone");

  const pendingSurvey = useCoachStore((s) => s.pendingSurvey);
  const setProfile = useCoachStore((s) => s.setProfile);
  const clearPendingSurvey = useCoachStore((s) => s.clearPendingSurvey);
  const trackEvent = useCoachStore((s) => s.trackEvent);

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [waUrl, setWaUrl] = useState<string | null>(null);

  /** Prefer pending survey (canonical); URL query is fallback for display only. */
  const phone =
    (pendingSurvey?.phone ? normalizePhoneDigits(pendingSurvey.phone) : null) ??
    (phoneParam ? normalizePhoneDigits(phoneParam) : null) ??
    "";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const u = sessionStorage.getItem(WA_URL_KEY);
    if (u) {
      setWaUrl(u);
      sessionStorage.removeItem(WA_URL_KEY);
    }
  }, []);

  async function verify() {
    setError(null);
    if (!pendingSurvey) {
      setError("Session expired — please complete the survey again.");
      return;
    }
    const pendingPhone = normalizePhoneDigits(pendingSurvey.phone);
    if (!pendingPhone || pendingPhone !== phone) {
      setError("Phone number does not match your survey. Start again.");
      return;
    }
    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setError("Enter the 6-digit code shown in WhatsApp.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: pendingPhone, code: trimmed }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Verification failed");
        return;
      }

      const now = new Date().toISOString();
      setProfile({
        phone: pendingSurvey.phone,
        ageRange: pendingSurvey.ageRange,
        gender: pendingSurvey.gender,
        goal: pendingSurvey.goal,
        workoutsPerWeek: pendingSurvey.workoutsPerWeek,
        workoutDuration: pendingSurvey.workoutDuration,
        fitnessLevel: pendingSurvey.fitnessLevel,
        scheduledIsoDays: pendingSurvey.scheduledIsoDays,
        reminderTime: "09:00",
        onboardingCompletedAt: now,
        verifiedAt: now,
      });

      await fetch("/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: pendingSurvey.phone,
          ageRange: pendingSurvey.ageRange,
          gender: pendingSurvey.gender,
          goal: pendingSurvey.goal,
          workoutsPerWeek: pendingSurvey.workoutsPerWeek,
          workoutDuration: pendingSurvey.workoutDuration,
          fitnessLevel: pendingSurvey.fitnessLevel,
          createdAt: now,
        }),
      }).catch(() => {});

      clearPendingSurvey();
      trackEvent("plan_generated", {});
      router.replace("/plan");
    } finally {
      setLoading(false);
    }
  }

  if (!phone) {
    return (
      <div className="min-h-dvh bg-zinc-50 px-5 py-10 dark:bg-black">
        <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
          Missing phone.{" "}
          <Link className="text-emerald-700 underline" href="/onboarding">
            Go to onboarding
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-zinc-50 px-5 py-10 dark:bg-black">
      <div className="mx-auto flex max-w-lg flex-col gap-6">
        <Link
          href="/onboarding"
          className="text-sm font-medium text-emerald-800 hover:underline dark:text-emerald-400"
        >
          ← Back
        </Link>

        <Card className="space-y-4">
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            Verify with WhatsApp
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            We opened WhatsApp with a message to{" "}
            <strong className="font-mono">+{phone}</strong> containing your
            code. Check the chat draft, then enter the 6-digit code here.
          </p>
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Open WhatsApp again
            </a>
          ) : null}
          <label className="block space-y-2">
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Code
            </span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 font-mono text-lg tracking-widest text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </label>
          {error ? (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          ) : null}
          <Button
            className="w-full"
            disabled={loading || code.length !== 6}
            onClick={() => void verify()}
          >
            {loading ? "Checking…" : "Continue to plan"}
          </Button>
        </Card>
      </div>
    </div>
  );
}
