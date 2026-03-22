"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { format } from "date-fns";
import { BadgeShield } from "@/components/BadgeShield";
import { Card } from "@/components/ui/Card";
import {
  BADGE_CATEGORY_LABEL,
  BADGE_DEFINITIONS,
  TOTAL_BADGES,
  badgeCategoryEmoji,
  type BadgeDef,
} from "@/lib/badge-definitions";
import type { BadgeCategory } from "@/lib/types";
import { badgeDetailedShareMessage, whatsAppShareUrl } from "@/lib/whatsapp";
import { useCoachStore } from "@/store/useCoachStore";

const CATEGORY_ORDER: BadgeCategory[] = [
  "progression",
  "consistency",
  "effort",
  "special",
  "meta",
];

export default function BadgesPage() {
  const router = useRouter();
  const profile = useCoachStore((s) => s.profile);
  const badges = useCoachStore((s) => s.badges);
  const currentDay = useCoachStore((s) => s.currentDay);
  const markBadgeShared = useCoachStore((s) => s.markBadgeShared);
  const trackEvent = useCoachStore((s) => s.trackEvent);

  useEffect(() => {
    if (!profile) {
      router.replace("/onboarding");
    }
  }, [profile, router]);

  useEffect(() => {
    if (profile) {
      trackEvent("badges_screen_view", { earned: badges.length });
    }
  }, [profile, badges.length, trackEvent]);

  const grouped = useMemo(() => {
    const m: Record<BadgeCategory, BadgeDef[]> = {
      progression: [],
      consistency: [],
      effort: [],
      special: [],
      meta: [],
    };
    for (const d of BADGE_DEFINITIONS) {
      m[d.type].push(d);
    }
    return m;
  }, []);

  const earnedById = useMemo(() => {
    const map = new Map<string, { earnedAt: string }>();
    for (const b of badges) {
      map.set(b.badgeId, { earnedAt: b.earnedAt });
    }
    return map;
  }, [badges]);

  const siteUrl =
    typeof window !== "undefined" ? window.location.origin : "";

  if (!profile) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-50 dark:bg-black">
        <p className="text-sm text-zinc-500">Loading…</p>
      </div>
    );
  }

  const earnedCount = badges.length;

  return (
    <div className="min-h-dvh bg-zinc-50 px-5 pb-16 pt-8 dark:bg-black">
      <div className="mx-auto flex max-w-lg flex-col gap-6">
        <header className="flex flex-col gap-3">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-emerald-800 hover:underline dark:text-emerald-400"
          >
            ← Dashboard
          </Link>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
              Collection
            </p>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              Badges
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {earnedCount}/{TOTAL_BADGES} shields earned — tap share on any badge
              you&apos;ve unlocked.
            </p>
          </div>
        </header>

        {CATEGORY_ORDER.map((cat) => (
          <section key={cat} className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              {BADGE_CATEGORY_LABEL[cat]}
            </h2>
            <ul className="space-y-4">
              {grouped[cat].map((def) => {
                const earned = earnedById.get(def.id);
                const locked = !earned;
                const shareText = badgeDetailedShareMessage({
                  categoryEmoji: badgeCategoryEmoji(def.type),
                  badgeName: def.name,
                  description: def.description,
                  programDay: Math.min(currentDay, 30),
                  siteUrl,
                });
                const shareHref = whatsAppShareUrl(shareText);

                return (
                  <li key={def.id}>
                    <Card className="flex gap-4 p-4">
                      <BadgeShield
                        category={def.type}
                        locked={locked}
                        size={64}
                        className="mt-0.5"
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div>
                          <p className="font-semibold text-zinc-900 dark:text-zinc-50">
                            {def.name}
                          </p>
                          <p className="text-sm text-zinc-600 dark:text-zinc-400">
                            {def.description}
                          </p>
                        </div>
                        {earned ? (
                          <>
                            <p className="text-xs text-zinc-500">
                              Earned{" "}
                              {format(
                                new Date(earned.earnedAt),
                                "MMM d, yyyy"
                              )}
                            </p>
                            <a
                              href={shareHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => markBadgeShared(def.id)}
                              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-500"
                            >
                              Share on WhatsApp
                            </a>
                          </>
                        ) : (
                          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            Locked — keep training to earn this shield.
                          </p>
                        )}
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
