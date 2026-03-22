import type { FitnessLevel } from "./types";

export type Exercise = { name: string; seconds: number; detail?: string };

export type WorkoutBlock = {
  title: string;
  exercises: Exercise[];
};

function scaleSeconds(
  base: number,
  duration: 10 | 15 | 20,
  level: FitnessLevel
): number {
  const durMult = duration / 15;
  const lvl =
    level === "beginner" ? 0.9 : level === "some" ? 1 : 1.08;
  return Math.round(base * durMult * lvl);
}

export function buildWorkoutForDay(
  programDay: number,
  duration: 10 | 15 | 20,
  level: FitnessLevel,
  variant: "A" | "B"
): WorkoutBlock[] {
  const isA =
    variant === "A"
      ? programDay % 2 === 1
      : programDay % 2 === 0;
  const s = (sec: number) => scaleSeconds(sec, duration, level);

  if (isA) {
    return [
      {
        title: "Warm-up",
        exercises: [
          { name: "Arm circles", seconds: s(30) },
          { name: "Hip openers", seconds: s(40) },
          { name: "Jumping jacks", seconds: s(35) },
        ],
      },
      {
        title: "Push & core",
        exercises: [
          {
            name: "Incline push-ups",
            seconds: s(45),
            detail: "Hands elevated if needed",
          },
          { name: "Plank shoulder taps", seconds: s(40) },
          { name: "Dead bug", seconds: s(45) },
        ],
      },
      {
        title: "Legs",
        exercises: [
          { name: "Squats", seconds: s(50) },
          { name: "Reverse lunges", seconds: s(45), detail: "Alt legs" },
          { name: "Glute bridge hold", seconds: s(40) },
        ],
      },
      {
        title: "Finisher",
        exercises: [
          { name: "Mountain climbers", seconds: s(35) },
          { name: "Superman hold", seconds: s(30) },
        ],
      },
      {
        title: "Cooldown",
        exercises: [
          { name: "Quad stretch", seconds: s(35), detail: "Each side" },
          { name: "Chest opener", seconds: s(35) },
          { name: "Deep breathing", seconds: s(40) },
        ],
      },
    ];
  }

  return [
    {
      title: "Warm-up",
      exercises: [
        { name: "Cat-cow", seconds: s(40) },
        { name: "Leg swings", seconds: s(35), detail: "Each side" },
        { name: "High knees", seconds: s(35) },
      ],
    },
    {
      title: "Pull & posture",
      exercises: [
        {
          name: "Tabletop rows",
          seconds: s(45),
          detail: "Under a sturdy table",
        },
        { name: "Wall angels", seconds: s(40) },
        { name: "Hollow body hold", seconds: s(35) },
      ],
    },
    {
      title: "Athletic legs",
      exercises: [
        { name: "Split squat", seconds: s(45), detail: "Each side" },
        { name: "Calf raises", seconds: s(40) },
        { name: "Side plank", seconds: s(35), detail: "Each side" },
      ],
    },
    {
      title: "Metcon",
      exercises: [
        { name: "Burpees (controlled)", seconds: s(35) },
        { name: "Bear crawl", seconds: s(30) },
      ],
    },
    {
      title: "Cooldown",
      exercises: [
        { name: "Hamstring floss", seconds: s(40) },
        { name: "Child's pose", seconds: s(45) },
      ],
    },
  ];
}

export function totalSeconds(blocks: WorkoutBlock[]): number {
  return blocks.reduce(
    (sum, b) => sum + b.exercises.reduce((a, e) => a + e.seconds, 0),
    0
  );
}
