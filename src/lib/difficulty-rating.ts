/** Maps emoji difficulty to 1–5 for XP / “Extra Push” badge logic. */
export const DIFFICULTY_OPTIONS = [
  { emoji: "😌", label: "Very easy", rating: 1 as const },
  { emoji: "🙂", label: "Easy", rating: 2 as const },
  { emoji: "😐", label: "Just right", rating: 3 as const },
  { emoji: "😤", label: "Hard", rating: 4 as const },
  { emoji: "🔥", label: "Brutal", rating: 5 as const },
] as const;
