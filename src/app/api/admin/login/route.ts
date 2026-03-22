import { NextResponse } from "next/server";
import { adminCookieValue, resolveAdminSecret } from "@/lib/server/admin-auth";

export async function POST(req: Request) {
  const secret = resolveAdminSecret();
  if (!secret) {
    return NextResponse.json(
      {
        error:
          "ADMIN_SECRET is not set. Add ADMIN_SECRET to .env.local (see .env.example).",
      },
      { status: 503 }
    );
  }

  let body: { password?: string };
  try {
    body = (await req.json()) as { password?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body.password !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = adminCookieValue();
  const res = NextResponse.json({ ok: true });
  res.cookies.set("coach_admin", token, {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
