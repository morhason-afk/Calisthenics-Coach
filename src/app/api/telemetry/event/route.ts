import { NextResponse } from "next/server";
import { appendTelemetry } from "@/lib/server/users";

export async function POST(req: Request) {
  let body: {
    email?: string;
    phone?: string;
    eventName?: string;
    metadata?: Record<string, unknown>;
    timestamp?: string;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const userKey =
    body.phone?.trim() || body.email?.trim() || "";
  const eventName = body.eventName?.trim();
  if (!userKey || !eventName) {
    return NextResponse.json(
      { error: "phone (or email) and eventName required" },
      { status: 400 }
    );
  }

  appendTelemetry({
    email: userKey,
    eventName,
    metadata: body.metadata,
    timestamp: body.timestamp ?? new Date().toISOString(),
  });
  return NextResponse.json({ ok: true });
}
