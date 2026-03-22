import type { BadgeCategory } from "./types";

export const BADGE_CATEGORY_LABEL: Record<BadgeCategory, string> = {
  progression: "Progression",
  consistency: "Consistency",
  effort: "Effort",
  special: "Special",
  meta: "Elite",
};

export function badgeCategoryEmoji(type: BadgeCategory): string {
  switch (type) {
    case "progression":
      return "🏆";
    case "consistency":
      return "🔥";
    case "effort":
      return "💪";
    case "special":
      return "✨";
    case "meta":
      return "🌟";
  }
}

export type BadgeDef = {
  id: string;
  name: string;
  type: BadgeCategory;
  description: string;
};

export const BADGE_DEFINITIONS: BadgeDef[] = [
  // Progression
  {
    id: "getting_started",
    name: "Getting Started",
    type: "progression",
    description: "Completed Day 1",
  },
  {
    id: "week_1_warrior",
    name: "Week 1 Warrior",
    type: "progression",
    description: "Reached Day 7",
  },
  {
    id: "halfway_hero",
    name: "Halfway Hero",
    type: "progression",
    description: "Reached Day 14",
  },
  {
    id: "program_finisher",
    name: "Program Finisher",
    type: "progression",
    description: "Completed Day 30",
  },
  // Consistency
  {
    id: "streak_3",
    name: "On Fire",
    type: "consistency",
    description: "3-day streak",
  },
  {
    id: "streak_7",
    name: "Unbroken",
    type: "consistency",
    description: "7-day streak",
  },
  {
    id: "streak_14",
    name: "Iron Will",
    type: "consistency",
    description: "14-day streak",
  },
  {
    id: "no_skips_week",
    name: "No Skips Week",
    type: "consistency",
    description: "Worked out every scheduled day this week",
  },
  // Effort
  {
    id: "no_quit",
    name: "No Quit",
    type: "effort",
    description: "Finished a workout without pausing",
  },
  {
    id: "extra_push",
    name: "Extra Push",
    type: "effort",
    description: "Rated effort 5/5",
  },
  // Special
  {
    id: "early_bird",
    name: "Early Bird",
    type: "special",
    description: "Workout before 8am",
  },
  {
    id: "night_owl",
    name: "Night Owl",
    type: "special",
    description: "Workout after 10pm",
  },
  {
    id: "comeback",
    name: "Comeback",
    type: "special",
    description: "Returned after 3+ missed days",
  },
  {
    id: "double_trouble",
    name: "Double Trouble",
    type: "special",
    description: "Two workouts in one day",
  },
  {
    id: "beast_mode",
    name: "Beast Mode",
    type: "special",
    description: "5 workouts in one week",
  },
  // Meta
  {
    id: "unstoppable",
    name: "Unstoppable",
    type: "meta",
    description: "30-day streak",
  },
  {
    id: "habit_builder",
    name: "Habit Builder",
    type: "meta",
    description: "20 total workouts completed",
  },
];

export const TOTAL_BADGES = BADGE_DEFINITIONS.length;

export function getBadgeById(id: string) {
  return BADGE_DEFINITIONS.find((b) => b.id === id);
}
