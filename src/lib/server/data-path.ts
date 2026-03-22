import { mkdirSync } from "fs";
import { join } from "path";

export function dataDir(): string {
  const dir = join(process.cwd(), "data");
  try {
    mkdirSync(dir, { recursive: true });
  } catch {
    /* exists */
  }
  return dir;
}

export function usersFile(): string {
  return join(dataDir(), "users.json");
}

export function eventsFile(): string {
  return join(dataDir(), "events.jsonl");
}

export function authCodesFile(): string {
  return join(dataDir(), "auth-codes.json");
}
