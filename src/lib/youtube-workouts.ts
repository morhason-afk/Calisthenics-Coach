import type { FitnessLevel } from "./types";

export type SessionLength = 10 | 15 | 20;

export type WorkoutPoolKey = `${SessionLength}-${FitnessLevel}`;

export const ALL_WORKOUT_POOL_KEYS: WorkoutPoolKey[] = [
  "10-beginner",
  "10-some",
  "10-intermediate",
  "15-beginner",
  "15-some",
  "15-intermediate",
  "20-beginner",
  "20-some",
  "20-intermediate",
];

/**
 * 2–3 YouTube video IDs per session length + difficulty.
 * Rotate by program day **within this list only** (`(day - 1) % length`).
 * Editable via **Admin → Workout library** (`data/workout-video-pools.json`).
 */
export const WORKOUT_VIDEO_POOLS: Record<WorkoutPoolKey, readonly string[]> = {
  "10-beginner": [
    "HRvFxrFGqA4",
    "xafq0q5lIq4",
    "YyBcMVQylas",
  ],
  "10-some": [
    "W2Bm9dfQjbk",
    "nVF8Y0xW-YQ",
    "P3HKHN2M72M",
  ],
  "10-intermediate": [
    "0nJRd5NXM5I",
    "3h3z2wR9sYc",
    "eCG5zWb3TWM",
  ],

  "15-beginner": [
    "xCSaHRtgw1w",
    "h71RmQELrTQ",
    "FLQqCyhTQdE",
  ],
  "15-some": [
    "XX1-nL9oM2E",
    "Gc6LiaPyvL8",
    "njeNUPIHTsU",
  ],
  "15-intermediate": [
    "Ytk6__2HYcI",
    "eMn8DbeP8Vk",
    "CsPaskVaKa8",
  ],

  "20-beginner": [
    "H2U3HwAyBXg",
    "UItWltVZZmE",
    "dlMxA_L2FDQ",
  ],
  "20-some": [
    "ixKRye1PqXU",
    "ctEOE18flg4",
    "C7-xW9mRNiI",
  ],
  "20-intermediate": [
    "T3b-khQ6x6s",
    "tZYHuF6k52k",
    "jDk29sNyxIE",
  ],
};

function idsFor(
  pools: Record<string, readonly string[] | undefined>,
  duration: SessionLength,
  level: FitnessLevel
): readonly string[] {
  const key = `${duration}-${level}` as WorkoutPoolKey;
  let list = pools[key];
  if (!list?.length) list = pools[`${duration}-some`];
  if (!list?.length) list = WORKOUT_VIDEO_POOLS[key];
  if (!list?.length) list = WORKOUT_VIDEO_POOLS[`${duration}-some`];
  return list ?? [];
}

/**
 * YouTube video id for this program day (alternates within the pool for this length+level).
 * @param pools — from `/api/workout-pools` merged config, or defaults.
 */
export function pickYoutubeVideoId(
  programDay: number,
  duration: SessionLength,
  level: FitnessLevel,
  pools: Record<string, readonly string[]> = WORKOUT_VIDEO_POOLS
): string {
  const ids = idsFor(pools, duration, level);
  if (!ids.length) return "";
  const i = Math.abs(programDay - 1) % ids.length;
  return ids[i]!;
}

export function youtubeWorkoutUrl(
  programDay: number,
  duration: SessionLength,
  level: FitnessLevel,
  pools: Record<string, readonly string[]> = WORKOUT_VIDEO_POOLS
): string {
  const id = pickYoutubeVideoId(programDay, duration, level, pools);
  if (!id) return "";
  return `https://www.youtube.com/watch?v=${id}`;
}

const LEVEL_LABEL: Record<FitnessLevel, string> = {
  beginner: "Beginner",
  some: "Some experience",
  intermediate: "Intermediate",
};

export function youtubeWorkoutTitle(
  programDay: number,
  duration: SessionLength,
  level: FitnessLevel
): string {
  return `Day ${programDay} · ${duration} min · ${LEVEL_LABEL[level]}`;
}
