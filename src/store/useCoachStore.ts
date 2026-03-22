"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  addDays,
  differenceInCalendarDays,
  format,
  getISODay,
  startOfWeek,
} from "date-fns";
import type {
  AnalyticsEvent,
  DayCompletion,
  PendingSurvey,
  UserBadge,
  UserProfile,
} from "@/lib/types";
import { computeWorkoutXp } from "@/lib/xp";
import { buildScheduledIsoDays } from "@/lib/plan";

function uid(): string {
  return crypto.randomUUID();
}

function todayKey(): string {
  return format(new Date(), "yyyy-MM-dd");
}

function parseDay(d: string): Date {
  return new Date(d + "T12:00:00");
}

type CoachState = {
  profile: UserProfile | null;
  /** Survey + phone waiting for verification code */
  pendingSurvey: PendingSurvey | null;
  currentDay: number;
  streak: number;
  totalXp: number;
  lastCompletedDate: string | null;
  streakSaveWeekKey: string;
  streakSaveUsed: boolean;
  completions: Record<number, DayCompletion>;
  completionDates: string[];
  badges: UserBadge[];
  events: AnalyticsEvent[];
  referralBanner: boolean;
  sessionWeekKey: string;
  sessionsThisWeek: number;
  totalWorkoutSessions: number;

  setReferralBanner: (v: boolean) => void;
  trackEvent: (name: string, metadata?: Record<string, unknown>) => void;

  setProfile: (p: UserProfile) => void;
  setPendingSurvey: (p: PendingSurvey) => void;
  clearPendingSurvey: () => void;
  setReminderTime: (time: string) => void;

  completeWorkout: (input: {
    programDay: number;
    effortRating: number;
    hadPause: boolean;
    hour: number;
    /** When returning after 2+ missed days, spend weekly save to keep streak */
    useStreakSave?: boolean;
  }) => { xpGained: number; newBadges: string[] };

  /** Returns true if a weekly save is available (does not consume). */
  canUseStreakSave: () => boolean;
  useStreakSave: () => boolean;

  markBadgeShared: (badgeId: string) => void;

  resetAll: () => void;
};

const empty = (): Omit<
  CoachState,
  | "setReferralBanner"
  | "trackEvent"
  | "setProfile"
  | "setPendingSurvey"
  | "clearPendingSurvey"
  | "setReminderTime"
  | "completeWorkout"
  | "canUseStreakSave"
  | "useStreakSave"
  | "markBadgeShared"
  | "resetAll"
> => ({
  profile: null,
  pendingSurvey: null,
  currentDay: 1,
  streak: 0,
  totalXp: 0,
  lastCompletedDate: null,
  streakSaveWeekKey: "",
  streakSaveUsed: false,
  completions: {},
  completionDates: [],
  badges: [],
  events: [],
  referralBanner: false,
  sessionWeekKey: "",
  sessionsThisWeek: 0,
  totalWorkoutSessions: 0,
});

function weekKeyMonday(d: Date): string {
  return format(startOfWeek(d, { weekStartsOn: 1 }), "yyyy-MM-dd");
}

/** SSR / server: no persistence. */
const noopStorage: Storage = {
  get length() {
    return 0;
  },
  clear() {},
  key: () => null,
  getItem: () => null,
  setItem() {},
  removeItem() {},
};

/** Dev-only: in-memory so refresh/new tab starts without a saved profile (localStorage ignored). */
function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    key: (i: number) => Array.from(map.keys())[i] ?? null,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  } as Storage;
}

let devMemoryStorage: Storage | null = null;

function getCoachPersistStorage(): Storage {
  if (typeof window === "undefined") {
    return noopStorage;
  }
  if (process.env.NODE_ENV === "development") {
    if (!devMemoryStorage) devMemoryStorage = createMemoryStorage();
    return devMemoryStorage;
  }
  return localStorage;
}

function hasBadge(list: UserBadge[], id: string) {
  return list.some((b) => b.badgeId === id);
}

function awardBadges(
  state: CoachState,
  ctx: {
    programDayCompleted: number;
    streakAfter: number;
    sameDaySecondWorkout: boolean;
    effortRating: number;
    hadPause: boolean;
    hour: number;
    missedDays: number;
    sessionsThisWeek: number;
    scheduledWeekComplete: boolean;
    totalWorkoutSessions: number;
  }
): string[] {
  const earned: string[] = [];
  const p = state.profile;
  if (!p) return earned;

  const tryAdd = (id: string) => {
    if (hasBadge(state.badges, id)) return;
    earned.push(id);
  };

  if (ctx.programDayCompleted >= 1) tryAdd("getting_started");
  if (ctx.programDayCompleted >= 7) tryAdd("week_1_warrior");
  if (ctx.programDayCompleted >= 14) tryAdd("halfway_hero");
  if (ctx.programDayCompleted >= 30) tryAdd("program_finisher");

  if (ctx.streakAfter >= 3) tryAdd("streak_3");
  if (ctx.streakAfter >= 7) tryAdd("streak_7");
  if (ctx.streakAfter >= 14) tryAdd("streak_14");
  if (ctx.streakAfter >= 30) tryAdd("unstoppable");

  if (ctx.scheduledWeekComplete) tryAdd("no_skips_week");

  if (!ctx.hadPause) tryAdd("no_quit");
  if (ctx.effortRating >= 5) tryAdd("extra_push");

  if (ctx.hour < 8) tryAdd("early_bird");
  if (ctx.hour >= 22) tryAdd("night_owl");

  if (ctx.missedDays >= 3) tryAdd("comeback");
  if (ctx.sameDaySecondWorkout) tryAdd("double_trouble");
  if (ctx.sessionsThisWeek >= 5) tryAdd("beast_mode");
  if (ctx.totalWorkoutSessions >= 20) tryAdd("habit_builder");

  return earned;
}

export const useCoachStore = create<CoachState>()(
  persist(
    (set, get) => ({
      ...empty(),

      setReferralBanner: (v) => set({ referralBanner: v }),

      trackEvent: (eventName, metadata) => {
        const ev: AnalyticsEvent = {
          id: uid(),
          eventName,
          metadata,
          timestamp: new Date().toISOString(),
        };
        set((s) => ({
          events: [...s.events, ev].slice(-800),
        }));
        const phone = get().profile?.phone;
        if (phone && typeof window !== "undefined") {
          void fetch("/api/telemetry/event", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              phone,
              eventName,
              metadata,
              timestamp: ev.timestamp,
            }),
          }).catch(() => {});
        }
      },

      setProfile: (profile) => {
        const scheduledIsoDays =
          profile.scheduledIsoDays?.length > 0
            ? profile.scheduledIsoDays
            : buildScheduledIsoDays(profile.workoutsPerWeek);
        set({
          profile: { ...profile, scheduledIsoDays },
        });
      },

      setPendingSurvey: (p) => set({ pendingSurvey: p }),

      clearPendingSurvey: () => set({ pendingSurvey: null }),

      setReminderTime: (time) => {
        const p = get().profile;
        if (!p) return;
        set({ profile: { ...p, reminderTime: time } });
      },

      canUseStreakSave: () => {
        const s = get();
        const wk = weekKeyMonday(new Date());
        if (s.streakSaveWeekKey !== wk) {
          set({ streakSaveWeekKey: wk, streakSaveUsed: false });
        }
        return !get().streakSaveUsed;
      },

      useStreakSave: () => {
        const s = get();
        const wk = weekKeyMonday(new Date());
        if (s.streakSaveWeekKey !== wk) {
          set({ streakSaveWeekKey: wk, streakSaveUsed: false });
        }
        const cur = get();
        if (cur.streakSaveUsed) return false;
        set({ streakSaveUsed: true });
        get().trackEvent("streak_save_used", {});
        return true;
      },

      completeWorkout: (input) => {
        const s = get();
        const p = s.profile;
        if (!p) return { xpGained: 0, newBadges: [] };

        const today = todayKey();
        const last = s.lastCompletedDate;
        const sameDaySecondWorkout = last === today;

        let missedDays = 0;
        if (last && !sameDaySecondWorkout) {
          missedDays = Math.max(
            0,
            differenceInCalendarDays(parseDay(today), parseDay(last)) - 1
          );
        }

        let streakAfter = s.streak;
        if (sameDaySecondWorkout) {
          streakAfter = s.streak;
        } else if (!last) {
          streakAfter = 1;
        } else {
          const gap = differenceInCalendarDays(
            parseDay(today),
            parseDay(last)
          );
          if (gap === 1) streakAfter = s.streak + 1;
          else if (gap > 1) {
            if (input.useStreakSave && get().useStreakSave()) {
              streakAfter = s.streak;
            } else {
              streakAfter = 1;
            }
          }
        }

        const xpGained = computeWorkoutXp(streakAfter);

        const datesWithToday = s.completionDates.includes(today)
          ? s.completionDates
          : [...s.completionDates, today];

        const wk = weekKeyMonday(new Date());
        let sessionWeekKey = s.sessionWeekKey;
        let sessionsThisWeek = s.sessionsThisWeek;
        if (sessionWeekKey !== wk) {
          sessionWeekKey = wk;
          sessionsThisWeek = 0;
        }
        sessionsThisWeek += 1;

        const totalWorkoutSessions = s.totalWorkoutSessions + 1;

        const alreadyDoneProgramDay = s.completions[input.programDay]?.completed;
        const completions = {
          ...s.completions,
          [input.programDay]: {
            day: input.programDay,
            completed: true,
            effortRating: input.effortRating,
            completedAt: new Date().toISOString(),
            hadPause: input.hadPause,
          },
        };

        let nextDay = s.currentDay;
        if (
          !alreadyDoneProgramDay &&
          input.programDay === s.currentDay &&
          input.programDay < 30
        ) {
          nextDay = input.programDay + 1;
        }

        const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
        const isoDays = p.scheduledIsoDays;
        let scheduledWeekComplete = true;
        for (let i = 0; i < 7; i++) {
          const day = addDays(weekStart, i);
          const iso = format(day, "yyyy-MM-dd");
          const dow = getISODay(day);
          if (!isoDays.includes(dow)) continue;
          if (!datesWithToday.includes(iso)) {
            scheduledWeekComplete = false;
            break;
          }
        }

        const newBadges = awardBadges(
          { ...s, completions, badges: s.badges, profile: p },
          {
            programDayCompleted: input.programDay,
            streakAfter,
            sameDaySecondWorkout,
            effortRating: input.effortRating,
            hadPause: input.hadPause,
            hour: input.hour,
            missedDays,
            sessionsThisWeek,
            scheduledWeekComplete,
            totalWorkoutSessions,
          }
        );

        const badgeEntries: UserBadge[] = newBadges.map((id) => ({
          badgeId: id,
          earnedAt: new Date().toISOString(),
          shared: false,
        }));

        set({
          streak: streakAfter,
          totalXp: s.totalXp + xpGained,
          lastCompletedDate: today,
          completions,
          completionDates: datesWithToday,
          badges: [...s.badges, ...badgeEntries],
          currentDay: nextDay,
          sessionWeekKey,
          sessionsThisWeek,
          totalWorkoutSessions,
        });

        get().trackEvent("workout_completed", {
          programDay: input.programDay,
          xpGained,
          streak: streakAfter,
        });

        return { xpGained, newBadges };
      },

      markBadgeShared: (badgeId) => {
        set((s) => ({
          badges: s.badges.map((b) =>
            b.badgeId === badgeId ? { ...b, shared: true } : b
          ),
        }));
        get().trackEvent("badge_shared", { badgeId });
      },

      resetAll: () => set(empty()),
    }),
    {
      name: "coach-storage-v2",
      storage: createJSONStorage(() => getCoachPersistStorage()),
      partialize: (s) => ({
        profile: s.profile,
        pendingSurvey: s.pendingSurvey,
        currentDay: s.currentDay,
        streak: s.streak,
        totalXp: s.totalXp,
        lastCompletedDate: s.lastCompletedDate,
        streakSaveWeekKey: s.streakSaveWeekKey,
        streakSaveUsed: s.streakSaveUsed,
        completions: s.completions,
        completionDates: s.completionDates,
        badges: s.badges,
        events: s.events,
        sessionWeekKey: s.sessionWeekKey,
        sessionsThisWeek: s.sessionsThisWeek,
        totalWorkoutSessions: s.totalWorkoutSessions,
      }),
    }
  )
);
