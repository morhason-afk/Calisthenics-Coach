"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type Props = {
  title: string;
  description: string;
  children: (ctx: { logout: () => Promise<void> }) => ReactNode;
};

export function AdminAuthGate({ title, description, children }: Props) {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/cohort", { credentials: "include" });
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      if (!res.ok) {
        setAuthed(false);
        setError("Could not verify session");
        return;
      }
      setAuthed(true);
    } catch {
      setAuthed(false);
      setError("Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await load();
      } finally {
        if (!cancelled) setSessionChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
        credentials: "include",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Login failed");
        return;
      }
      setPassword("");
      await load();
    } finally {
      setLoading(false);
    }
  }

  const logout = useCallback(async () => {
    await fetch("/api/admin/logout", {
      method: "POST",
      credentials: "include",
    });
    setAuthed(false);
  }, []);

  if (!sessionChecked) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-50 dark:bg-black">
        <p className="text-sm text-zinc-500">Checking session…</p>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="min-h-dvh bg-zinc-50 px-5 py-16 dark:bg-black">
        <div className="mx-auto max-w-md">
          <Card className="space-y-4">
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              {title}
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {description}
            </p>
            <form onSubmit={login} className="space-y-3">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Admin password"
                className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                autoComplete="current-password"
              />
              {error ? (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              ) : null}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "…" : "Unlock"}
              </Button>
            </form>
            <Link
              href="/"
              className="block text-center text-sm text-emerald-800 underline-offset-4 hover:underline dark:text-emerald-400"
            >
              ← Home
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  return <>{children({ logout })}</>;
}
