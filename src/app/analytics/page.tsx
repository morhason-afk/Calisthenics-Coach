"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type StoredUser = {
  id: string;
  phone: string;
  ageRange: string;
  gender?: string;
  goal: string;
  workoutsPerWeek: number;
  workoutDuration: number;
  fitnessLevel: string;
  createdAt: string;
};

type TelemetryLine = {
  email: string;
  eventName: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
};

function AnalyticsDashboard({ logout }: { logout: () => Promise<void> }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<StoredUser[]>([]);
  const [events, setEvents] = useState<TelemetryLine[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/cohort", { credentials: "include" });
      const data = (await res.json()) as {
        error?: string;
        users?: StoredUser[];
        events?: TelemetryLine[];
      };
      if (res.status === 401) {
        await logout();
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Request failed");
        return;
      }
      setUsers(data.users ?? []);
      setEvents(data.events ?? []);
    } catch {
      setError("Failed to load");
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = useMemo(() => {
    const now = Date.now();
    const dayMs = 86_400_000;
    const sevenDaysAgo = now - 7 * dayMs;
    const newUsers7d = users.filter(
      (u) => new Date(u.createdAt).getTime() >= sevenDaysAgo
    ).length;

    const eventCounts = new Map<string, number>();
    for (const e of events) {
      eventCounts.set(e.eventName, (eventCounts.get(e.eventName) ?? 0) + 1);
    }
    const topEvents = [...eventCounts.entries()].sort((a, b) => b[1] - a[1]);

    const goals = new Map<string, number>();
    for (const u of users) {
      goals.set(u.goal, (goals.get(u.goal) ?? 0) + 1);
    }

    return {
      newUsers7d,
      eventCounts: topEvents,
      goalBreakdown: [...goals.entries()].sort((a, b) => b[1] - a[1]),
    };
  }, [users, events]);

  return (
    <div className="min-h-dvh bg-zinc-50 px-5 py-10 dark:bg-black">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Analytics
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Registered users (server) + recent telemetry from clients that
              send events.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/workouts">
              <Button variant="secondary">Workout library</Button>
            </Link>
            <Button variant="secondary" onClick={() => void load()}>
              Refresh
            </Button>
            <Button variant="secondary" onClick={() => void logout()}>
              Log out
            </Button>
            <Link href="/">
              <Button variant="ghost">Home</Button>
            </Link>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-zinc-500">Loading…</p>
        ) : null}
        {error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="space-y-1 p-4">
            <p className="text-xs font-medium uppercase text-zinc-500">
              Total users
            </p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {users.length}
            </p>
          </Card>
          <Card className="space-y-1 p-4">
            <p className="text-xs font-medium uppercase text-zinc-500">
              New (7 days)
            </p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats.newUsers7d}
            </p>
          </Card>
          <Card className="space-y-1 p-4">
            <p className="text-xs font-medium uppercase text-zinc-500">
              Telemetry lines
            </p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {events.length}
            </p>
            <p className="text-xs text-zinc-500">Last ~1000 lines</p>
          </Card>
          <Card className="space-y-1 p-4">
            <p className="text-xs font-medium uppercase text-zinc-500">
              Unique event types
            </p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats.eventCounts.length}
            </p>
          </Card>
        </div>

        {stats.goalBreakdown.length > 0 ? (
          <Card className="space-y-3 p-4">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Goals (registered users)
            </h2>
            <ul className="flex flex-wrap gap-2 text-sm">
              {stats.goalBreakdown.map(([g, n]) => (
                <li
                  key={g}
                  className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  {g}: <strong>{n}</strong>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        <Card className="space-y-3 p-4">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Event volume (sample)
          </h2>
          <div className="max-h-48 overflow-y-auto font-mono text-xs text-zinc-600 dark:text-zinc-400">
            {stats.eventCounts.length === 0 ? (
              <p className="text-zinc-500">No events yet.</p>
            ) : (
              stats.eventCounts.map(([name, count]) => (
                <div
                  key={name}
                  className="flex justify-between gap-4 border-b border-zinc-100 py-1 dark:border-zinc-900"
                >
                  <span className="truncate">{name}</span>
                  <span className="shrink-0 font-semibold text-zinc-800 dark:text-zinc-200">
                    {count}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="overflow-x-auto">
          <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            All users ({users.length})
          </h2>
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
                <th className="py-2 pr-3 font-medium">Phone</th>
                <th className="py-2 pr-3 font-medium">Age</th>
                <th className="py-2 pr-3 font-medium">Gender</th>
                <th className="py-2 pr-3 font-medium">Goal</th>
                <th className="py-2 pr-3 font-medium">Level</th>
                <th className="py-2 pr-3 font-medium">Min</th>
                <th className="py-2 pr-3 font-medium">×/wk</th>
                <th className="py-2 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-4 text-zinc-500">
                    No registered users yet.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-zinc-100 dark:border-zinc-900"
                  >
                    <td className="py-2 pr-3 font-mono text-xs text-zinc-800 dark:text-zinc-200">
                      +{u.phone}
                    </td>
                    <td className="py-2 pr-3 text-zinc-700 dark:text-zinc-300">
                      {u.ageRange}
                    </td>
                    <td className="py-2 pr-3 text-zinc-700 dark:text-zinc-300">
                      {u.gender ?? "—"}
                    </td>
                    <td className="py-2 pr-3 text-zinc-700 dark:text-zinc-300">
                      {u.goal}
                    </td>
                    <td className="py-2 pr-3 text-zinc-700 dark:text-zinc-300">
                      {u.fitnessLevel}
                    </td>
                    <td className="py-2 pr-3 text-zinc-700 dark:text-zinc-300">
                      {u.workoutDuration}
                    </td>
                    <td className="py-2 pr-3 text-zinc-700 dark:text-zinc-300">
                      {u.workoutsPerWeek}
                    </td>
                    <td className="py-2 text-xs text-zinc-500">
                      {new Date(u.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Recent events (chronological)
          </h2>
          <div className="max-h-96 overflow-y-auto font-mono text-xs text-zinc-600 dark:text-zinc-400">
            {events.length === 0 ? (
              <p className="text-zinc-500">No telemetry lines yet.</p>
            ) : (
              [...events].reverse().map((e, i) => (
                <div
                  key={`${e.timestamp}-${e.email}-${e.eventName}-${i}`}
                  className="border-b border-zinc-100 py-1 dark:border-zinc-900"
                >
                  {e.timestamp} · {e.email} · {e.eventName}
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <AdminAuthGate
      title="Admin analytics"
      description={
        "Not linked from the app. Set ADMIN_SECRET in .env.local, or for local dev only use password: coach-local-admin-dev-only (see ADMIN_TOOLS.md)."
      }
    >
      {(ctx) => <AnalyticsDashboard logout={ctx.logout} />}
    </AdminAuthGate>
  );
}
