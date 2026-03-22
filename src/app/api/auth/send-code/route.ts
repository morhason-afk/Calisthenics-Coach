import { randomInt } from "crypto";
import { NextResponse } from "next/server";
import { setAuthCode } from "@/lib/server/auth-codes";
import { normalizePhoneDigits } from "@/lib/phone";
import { whatsAppVerificationDraftUrl } from "@/lib/whatsapp";

export async function POST(req: Request) {
  let body: { phone?: string };
  try {
    body = (await req.json()) as { phone?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const normalized = normalizePhoneDigits(body.phone ?? "");
  if (!normalized) {
    return NextResponse.json(
      { error: "Enter a valid WhatsApp number with country code." },
      { status: 400 }
    );
  }

  const code = String(randomInt(100000, 1000000));
  setAuthCode(normalized, code);

  const whatsappUrl = whatsAppVerificationDraftUrl(normalized, code);

  return NextResponse.json({ ok: true, whatsappUrl });
}
