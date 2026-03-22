/**
 * +10 base XP per workout, +5 streak bonus when streak >= 2 after completion.
 * Multipliers: 3-day streak → x1.2, 7-day streak → x1.5 (7 takes precedence).
 */
export function computeWorkoutXp(streakAfterCompletion: number): number {
  const base = 10;
  const streakBonus = streakAfterCompletion >= 2 ? 5 : 0;
  let mult = 1;
  if (streakAfterCompletion >= 7) mult = 1.5;
  else if (streakAfterCompletion >= 3) mult = 1.2;
  return Math.round((base + streakBonus) * mult);
}
