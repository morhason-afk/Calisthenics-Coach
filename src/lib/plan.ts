import type { FitnessLevel, Goal, PersonalizedPlan, UserProfile } from "./types";

const ISO_LABEL: Record<number, string> = {
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
  7: "Sun",
};

/** ISO-8601 weekday: 1 = Monday … 7 = Sunday */
export function buildScheduledIsoDays(workoutsPerWeek: number): number[] {
  const gap = Math.max(1, Math.floor(7 / workoutsPerWeek));
  const days: number[] = [];
  const start = 1;
  for (let i = 0; i < workoutsPerWeek; i++) {
    const v = start + i * gap;
    days.push(((v - 1) % 7) + 1);
  }
  return [...new Set(days)].sort((a, b) => a - b);
}

function pickTone(goal: Goal): string {
  switch (goal) {
    case "lose_weight":
      return "Supportive and momentum-focused — short wins, no guilt.";
    case "build_muscle":
      return "Direct and technical — form cues and progressive overload hints.";
    case "stay_active":
      return "Friendly and sustainable — celebrate showing up.";
    case "endurance":
      return "Steady and gritty — pacing and breathing emphasis.";
    default:
      return "Balanced coach tone.";
  }
}

function restFor(level: FitnessLevel, duration: 10 | 15 | 20): number {
  const base =
    level === "beginner" ? 50 : level === "some" ? 40 : 30;
  const adj = duration >= 20 ? -5 : duration <= 10 ? 5 : 0;
  return Math.max(25, Math.min(70, base + adj));
}

export function buildPersonalizedPlan(profile: UserProfile): PersonalizedPlan {
  const { fitnessLevel, workoutDuration, goal, scheduledIsoDays } = profile;
  const restSeconds = restFor(fitnessLevel, workoutDuration);

  const structure = scheduledIsoDays.map(
    (iso) => `${ISO_LABEL[iso] ?? "?"} · ${workoutDuration} min`
  );

  const intensity =
    fitnessLevel === "beginner"
      ? `Controlled tempo, ${restSeconds}s rest between sets, focus on form.`
      : fitnessLevel === "some"
        ? `Moderate pace, ${restSeconds}s rest, add a rep when movements feel smooth.`
        : `Crisp pace, ${restSeconds}s rest, push close to technical failure on last sets.`;

  return {
    weeklyStructure: structure,
    intensity,
    tone: pickTone(goal),
    restSeconds,
    variant: goal === "build_muscle" || goal === "endurance" ? "B" : "A",
  };
}
