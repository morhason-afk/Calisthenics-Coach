import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyAdminCookie } from "@/lib/server/admin-auth";
import {
  readMergedWorkoutPools,
  writeWorkoutPools,
} from "@/lib/server/workout-pools";

export async function GET() {
  const cookie = (await cookies()).get("coach_admin")?.value;
  if (!verifyAdminCookie(cookie)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ pools: readMergedWorkoutPools() });
}

export async function PUT(req: Request) {
  const cookie = (await cookies()).get("coach_admin")?.value;
  if (!verifyAdminCookie(cookie)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const pools =
    body && typeof body === "object" && "pools" in body
      ? (body as { pools: unknown }).pools
      : body;

  if (!pools || typeof pools !== "object") {
    return NextResponse.json({ error: "Expected { pools: { ... } }" }, { status: 400 });
  }

  const result = writeWorkoutPools(pools as Record<string, unknown>);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true, pools: readMergedWorkoutPools() });
}
