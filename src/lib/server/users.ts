import { readFileSync, writeFileSync, existsSync, appendFileSync } from "fs";
import { usersFile, eventsFile } from "./data-path";

export type StoredUser = {
  id: string;
  /** WhatsApp / primary id (digits only). */
  phone: string;
  ageRange: string;
  gender?: string;
  goal: string;
  workoutsPerWeek: number;
  workoutDuration: number;
  fitnessLevel: string;
  createdAt: string;
};

function readUsers(): StoredUser[] {
  const path = usersFile();
  if (!existsSync(path)) return [];
  try {
    const raw = readFileSync(path, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return (parsed as StoredUser[]).filter(
      (u) => u && typeof u.phone === "string" && u.phone.length > 0
    );
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]): void {
  writeFileSync(usersFile(), JSON.stringify(users, null, 2), "utf8");
}

export function listUsers(): StoredUser[] {
  return readUsers();
}

export function upsertUser(user: StoredUser): void {
  const users = readUsers();
  const key = user.phone.replace(/\D/g, "");
  const idx = users.findIndex((u) => u.phone.replace(/\D/g, "") === key);
  if (idx >= 0) users[idx] = user;
  else users.push(user);
  writeUsers(users);
}

export type TelemetryLine = {
  email: string;
  eventName: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
};

export function appendTelemetry(line: TelemetryLine): void {
  appendFileSync(eventsFile(), `${JSON.stringify(line)}\n`, "utf8");
}

export function readRecentTelemetry(limit = 500): TelemetryLine[] {
  const path = eventsFile();
  if (!existsSync(path)) return [];
  try {
    const raw = readFileSync(path, "utf8");
    const lines = raw
      .trim()
      .split("\n")
      .filter(Boolean)
      .slice(-limit);
    const out: TelemetryLine[] = [];
    for (const line of lines) {
      try {
        out.push(JSON.parse(line) as TelemetryLine);
      } catch {
        /* skip */
      }
    }
    return out;
  } catch {
    return [];
  }
}
