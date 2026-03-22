import { createHmac, timingSafeEqual } from "crypto";

/**
 * Password for `/analytics` and `/admin/*`.
 * In production, set `ADMIN_SECRET` in the environment.
 * In `next dev`, if unset, a documented dev-only default is used so local tools work without `.env`.
 */
export function resolveAdminSecret(): string {
  const explicit = process.env.ADMIN_SECRET?.trim();
  if (explicit) return explicit;
  const devOverride = process.env.ADMIN_SECRET_DEV?.trim();
  if (devOverride) return devOverride;
  if (process.env.NODE_ENV === "development") {
    return "coach-local-admin-dev-only";
  }
  return "";
}

export function adminCookieValue(): string {
  const secret = resolveAdminSecret();
  if (!secret) return "";
  return createHmac("sha256", secret)
    .update("coach-admin-auth-v1")
    .digest("hex");
}

export function verifyAdminCookie(cookie: string | undefined): boolean {
  if (!cookie) return false;
  const expected = adminCookieValue();
  if (!expected) return false;
  try {
    const a = Buffer.from(cookie, "utf8");
    const b = Buffer.from(expected, "utf8");
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
