import { existsSync, readFileSync, writeFileSync } from "fs";
import { authCodesFile } from "./data-path";

type Entry = { code: string; expiresAt: number };

type FileShape = Record<string, Entry>;

const TTL_MS = 10 * 60 * 1000;

/** Same-process fallback if disk is not writable. */
const memory = new Map<string, Entry>();

function loadFile(): FileShape {
  const path = authCodesFile();
  if (!existsSync(path)) return {};
  try {
    const raw = readFileSync(path, "utf8");
    const p = JSON.parse(raw) as unknown;
    if (!p || typeof p !== "object") return {};
    return p as FileShape;
  } catch {
    return {};
  }
}

function saveFile(data: FileShape): void {
  try {
    writeFileSync(authCodesFile(), JSON.stringify(data, null, 2), "utf8");
  } catch {
    /* read-only or serverless — memory still holds the code in this process */
  }
}

function purgeExpired(data: FileShape): void {
  const now = Date.now();
  for (const k of Object.keys(data)) {
    if (data[k].expiresAt < now) delete data[k];
  }
}

function purgeMemory(): void {
  const now = Date.now();
  for (const [k, v] of memory) {
    if (v.expiresAt < now) memory.delete(k);
  }
}

/** Key is normalized phone digits (E.164 without +). Persists to `data/auth-codes.json` when writable. */
export function setAuthCode(phoneDigits: string, code: string): void {
  const key = phoneDigits.replace(/\D/g, "");
  const entry: Entry = {
    code,
    expiresAt: Date.now() + TTL_MS,
  };
  memory.set(key, entry);

  const data = loadFile();
  purgeExpired(data);
  data[key] = entry;
  saveFile(data);
}

export function verifyAuthCode(phoneDigits: string, code: string): boolean {
  const normalized = phoneDigits.replace(/\D/g, "");
  const data = loadFile();
  purgeExpired(data);
  purgeMemory();

  const entry = data[normalized] ?? memory.get(normalized);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    delete data[normalized];
    memory.delete(normalized);
    saveFile(data);
    return false;
  }
  const ok = entry.code === code.trim();
  if (ok) {
    delete data[normalized];
    memory.delete(normalized);
    saveFile(data);
  }
  return ok;
}
