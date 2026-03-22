export type AgeRange = "18-24" | "25-34" | "35-44" | "45-54" | "55+";

/** Stored on profile / registration */
export type GenderOption =
  | "female"
  | "male"
  | "non_binary"
  | "prefer_not_to_say"
  | "other";

export type PendingSurvey = {
  /** WhatsApp number, digits only (E.164 without +). */
  phone: string;
  ageRange: AgeRange;
  gender?: string;
  goal: Goal;
  workoutsPerWeek: number;
  workoutDuration: 10 | 15 | 20;
  fitnessLevel: FitnessLevel;
  scheduledIsoDays: number[];
};

export type Goal =
  | "lose_weight"
  | "build_muscle"
  | "stay_active"
  | "endurance";

export type FitnessLevel = "beginner" | "some" | "intermediate";

export type BadgeCategory =
  | "progression"
  | "consistency"
  | "effort"
  | "special"
  | "meta";

export type UserProfile = {
  /** WhatsApp / primary id (digits only, E.164 without +). */
  phone: string;
  ageRange: AgeRange;
  gender?: string;
  goal: Goal;
  workoutsPerWeek: number;
  workoutDuration: 10 | 15 | 20;
  fitnessLevel: FitnessLevel;
  /** ISO weekday 1=Mon … 7=Sun — planned workout days */
  scheduledIsoDays: number[];
  reminderTime: string; // HH:mm
  onboardingCompletedAt: string;
  /** Set after WhatsApp verification code step. */
  verifiedAt?: string;
};

export type DayCompletion = {
  day: number;
  completed: boolean;
  effortRating?: number;
  completedAt?: string;
  hadPause?: boolean;
};

export type UserBadge = {
  badgeId: string;
  earnedAt: string;
  shared: boolean;
};

export type AnalyticsEvent = {
  id: string;
  eventName: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
};

export type PersonalizedPlan = {
  weeklyStructure: string[];
  intensity: string;
  tone: string;
  restSeconds: number;
  variant: "A" | "B";
};
