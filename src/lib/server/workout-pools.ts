import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
import {
  ALL_WORKOUT_POOL_KEYS,
  WORKOUT_VIDEO_POOLS,
  type WorkoutPoolKey,
} from "@/lib/youtube-workouts";
import { dataDir } from "./data-path";

export function workoutPoolsFile(): string {
  return join(dataDir(), "workout-video-pools.json");
}

function cloneDefaults(): Record<WorkoutPoolKey, string[]> {
  const out = {} as Record<WorkoutPoolKey, string[]>;
  for (const k of ALL_WORKOUT_POOL_KEYS) {
    out[k] = [...WORKOUT_VIDEO_POOLS[k]];
  }
  return out;
}

const ID_RE = /^[a-zA-Z0-9_-]{6,20}$/;

function sanitizeIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const x of raw) {
    if (typeof x !== "string") continue;
    const id = x.trim();
    if (!ID_RE.test(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

/** Merged view: defaults + optional overrides from `data/workout-video-pools.json`. */
export function readMergedWorkoutPools(): Record<WorkoutPoolKey, string[]> {
  const merged = cloneDefaults();
  const path = workoutPoolsFile();
  if (!existsSync(path)) return merged;
  try {
    const raw = readFileSync(path, "utf8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    for (const k of ALL_WORKOUT_POOL_KEYS) {
      const ids = sanitizeIds(parsed[k]);
      if (ids.length > 0) merged[k] = ids;
    }
  } catch {
    /* keep defaults */
  }
  return merged;
}

export function writeWorkoutPools(
  pools: Record<string, unknown>
): { ok: true } | { ok: false; error: string } {
  const out = cloneDefaults();
  for (const k of ALL_WORKOUT_POOL_KEYS) {
    const ids = sanitizeIds(pools[k]);
    if (ids.length === 0) {
      return { ok: false, error: `Pool "${k}" needs at least one valid YouTube video ID` };
    }
    out[k] = ids;
  }
  try {
    writeFileSync(workoutPoolsFile(), JSON.stringify(out, null, 2), "utf8");
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Write failed",
    };
  }
}
