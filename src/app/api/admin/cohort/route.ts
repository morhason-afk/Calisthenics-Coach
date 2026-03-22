import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyAdminCookie } from "@/lib/server/admin-auth";
import { listUsers, readRecentTelemetry } from "@/lib/server/users";

export async function GET() {
  const cookie = (await cookies()).get("coach_admin")?.value;
  if (!verifyAdminCookie(cookie)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = listUsers();
  const events = readRecentTelemetry(1000);
  return NextResponse.json({ users, events });
}
