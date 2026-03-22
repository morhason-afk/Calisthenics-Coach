import { NextResponse } from "next/server";
import { verifyAuthCode } from "@/lib/server/auth-codes";
import { normalizePhoneDigits } from "@/lib/phone";

export async function POST(req: Request) {
  let body: { phone?: string; code?: string };
  try {
    body = (await req.json()) as { phone?: string; code?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const normalized = normalizePhoneDigits(String(body.phone ?? ""));
  const code = body.code?.trim();
  if (!normalized || !code) {
    return NextResponse.json(
      { error: "Phone and code required" },
      { status: 400 }
    );
  }

  const ok = verifyAuthCode(normalized, code);
  if (!ok) {
    return NextResponse.json({ error: "Invalid or expired code" }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
