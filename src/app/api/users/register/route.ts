import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { upsertUser, type StoredUser } from "@/lib/server/users";

export async function POST(req: Request) {
  let body: Partial<StoredUser> & { phone?: string };
  try {
    body = (await req.json()) as Partial<StoredUser> & { phone?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const phone = body.phone?.replace(/\D/g, "") ?? "";
  if (!phone) {
    return NextResponse.json({ error: "Phone required" }, { status: 400 });
  }

  const user: StoredUser = {
    id: randomUUID(),
    phone,
    ageRange: String(body.ageRange ?? ""),
    gender: body.gender,
    goal: String(body.goal ?? ""),
    workoutsPerWeek: Number(body.workoutsPerWeek ?? 0),
    workoutDuration: Number(body.workoutDuration ?? 20),
    fitnessLevel: String(body.fitnessLevel ?? ""),
    createdAt: body.createdAt ?? new Date().toISOString(),
  };

  upsertUser(user);
  return NextResponse.json({ ok: true });
}
