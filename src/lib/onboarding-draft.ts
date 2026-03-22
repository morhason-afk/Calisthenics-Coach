import type { AgeRange, FitnessLevel, GenderOption, Goal } from "@/lib/types";

export const ONBOARDING_DRAFT_KEY = "coach-onboarding-draft-v1";

export type OnboardingDraft = {
  step: number;
  ageRange: AgeRange;
  gender: GenderOption | "";
  goal: Goal;
  workoutsPerWeek: number;
  workoutDuration: 10 | 15 | 20;
  fitnessLevel: FitnessLevel;
  phone: string;
};

const AGE_RANGES: AgeRange[] = ["18-24", "25-34", "35-44", "45-54", "55+"];
const GOALS: Goal[] = [
  "lose_weight",
  "build_muscle",
  "stay_active",
  "endurance",
];
const LEVELS: FitnessLevel[] = ["beginner", "some", "intermediate"];
const GENDERS: (GenderOption | "")[] = [
  "",
  "female",
  "male",
  "non_binary",
  "prefer_not_to_say",
  "other",
];

function clampStep(n: unknown, maxStep: number): number {
  if (typeof n !== "number" || Number.isNaN(n)) return 1;
  return Math.min(maxStep, Math.max(1, Math.floor(n)));
}

export function loadOnboardingDraft(maxStep: number): OnboardingDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(ONBOARDING_DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Partial<OnboardingDraft>;

    const step = clampStep(d.step, maxStep);
    const ageRange = AGE_RANGES.includes(d.ageRange as AgeRange)
      ? (d.ageRange as AgeRange)
      : "25-34";
    const gender = GENDERS.includes(d.gender as GenderOption | "")
      ? (d.gender as GenderOption | "")
      : "";
    const goal = GOALS.includes(d.goal as Goal) ? (d.goal as Goal) : "stay_active";
    let workoutsPerWeek =
      typeof d.workoutsPerWeek === "number" ? d.workoutsPerWeek : 3;
    workoutsPerWeek = Math.min(5, Math.max(2, Math.floor(workoutsPerWeek)));
    const workoutDuration =
      d.workoutDuration === 10 || d.workoutDuration === 15 || d.workoutDuration === 20
        ? d.workoutDuration
        : 20;
    const fitnessLevel = LEVELS.includes(d.fitnessLevel as FitnessLevel)
      ? (d.fitnessLevel as FitnessLevel)
      : "beginner";
    const phone =
      typeof d.phone === "string"
        ? d.phone
        : typeof (d as { email?: string }).email === "string"
          ? ""
          : "";

    return {
      step,
      ageRange,
      gender,
      goal,
      workoutsPerWeek,
      workoutDuration,
      fitnessLevel,
      phone,
    };
  } catch {
    return null;
  }
}

export function saveOnboardingDraft(d: OnboardingDraft): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify(d));
  } catch {
    /* quota / private mode */
  }
}

export function clearOnboardingDraft(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(ONBOARDING_DRAFT_KEY);
  } catch {
    /* ignore */
  }
}
