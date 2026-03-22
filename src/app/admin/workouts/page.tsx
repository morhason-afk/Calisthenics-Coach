"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  ALL_WORKOUT_POOL_KEYS,
  type WorkoutPoolKey,
} from "@/lib/youtube-workouts";

const POOL_LABELS: Record<WorkoutPoolKey, string> = {
  "10-beginner": "10 min · Beginner",
  "10-some": "10 min · Some experience",
  "10-intermediate": "10 min · Intermediate",
  "15-beginner": "15 min · Beginner",
  "15-some": "15 min · Some experience",
  "15-intermediate": "15 min · Intermediate",
  "20-beginner": "20 min · Beginner",
  "20-some": "20 min · Some experience",
  "20-intermediate": "20 min · Intermediate",
};

function idsToText(ids: string[]): string {
  return ids.join("\n");
}

function textToIds(text: string): string[] {
  return text
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function WorkoutPoolsEditor({
  logout,
}: {
  logout: () => Promise<void>;
}) {
  const [fields, setFields] = useState<Record<WorkoutPoolKey, string> | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/workout-pools");
      const data = (await res.json()) as {
        pools?: Record<string, string[]>;
      };
      const p = data.pools;
      if (!p) {
        setError("Invalid response");
        return;
      }
      const next = {} as Record<WorkoutPoolKey, string>;
      for (const k of ALL_WORKOUT_POOL_KEYS) {
        next[k] = idsToText(p[k] ?? []);
      }
      setFields(next);
    } catch {
      setError("Failed to load pools");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    if (!fields) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const pools: Record<string, string[]> = {};
      for (const k of ALL_WORKOUT_POOL_KEYS) {
        pools[k] = textToIds(fields[k] ?? "");
      }
      const res = await fetch("/api/admin/workout-pools", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ pools }),
      });
      const data = (await res.json()) as { error?: string; pools?: unknown };
      if (res.status === 401) {
        await logout();
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Save failed");
        return;
      }
      setMessage("Saved. Workout links update on the next page load.");
      if (data.pools && typeof data.pools === "object") {
        const p = data.pools as Record<string, string[]>;
        const next = {} as Record<WorkoutPoolKey, string>;
        for (const k of ALL_WORKOUT_POOL_KEYS) {
          next[k] = idsToText(p[k] ?? []);
        }
        setFields(next);
      }
    } catch {
      setError("Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-dvh bg-zinc-50 px-5 py-10 dark:bg-black">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Workout library
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Map each session length + difficulty to one or more YouTube
              video IDs (rotation by program day). Stored in{" "}
              <code className="text-xs">data/workout-video-pools.json</code>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/analytics">
              <Button variant="secondary">Analytics</Button>
            </Link>
            <Button variant="secondary" onClick={() => void load()}>
              Reload
            </Button>
            <Button variant="secondary" onClick={() => void logout()}>
              Log out
            </Button>
            <Link href="/">
              <Button variant="ghost">Home</Button>
            </Link>
          </div>
        </div>

        {loading || !fields ? (
          <p className="text-sm text-zinc-500">Loading pools…</p>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {ALL_WORKOUT_POOL_KEYS.map((k) => (
                <Card key={k} className="space-y-2 p-4">
                  <label className="block space-y-2">
                    <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                      {POOL_LABELS[k]}
                    </span>
                    <textarea
                      rows={4}
                      value={fields[k]}
                      onChange={(e) =>
                        setFields((prev) =>
                          prev
                            ? { ...prev, [k]: e.target.value }
                            : prev
                        )
                      }
                      className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                      spellCheck={false}
                      placeholder="One video ID per line (or comma-separated)"
                    />
                  </label>
                  {fields[k].trim() ? (
                    <a
                      href={`https://www.youtube.com/watch?v=${textToIds(fields[k])[0] ?? ""}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
                    >
                      Open first video →
                    </a>
                  ) : null}
                </Card>
              ))}
            </div>

            {error ? (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            ) : null}
            {message ? (
              <p className="text-sm text-emerald-800 dark:text-emerald-300">
                {message}
              </p>
            ) : null}

            <Button
              className="w-full sm:w-auto"
              disabled={saving}
              onClick={() => void save()}
            >
              {saving ? "Saving…" : "Save all pools"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminWorkoutsPage() {
  return (
    <AdminAuthGate
      title="Workout library"
      description={
        "Same login as analytics. Set ADMIN_SECRET in .env.local, or for local dev only: coach-local-admin-dev-only (see ADMIN_TOOLS.md)."
      }
    >
      {(ctx) => <WorkoutPoolsEditor logout={ctx.logout} />}
    </AdminAuthGate>
  );
}
