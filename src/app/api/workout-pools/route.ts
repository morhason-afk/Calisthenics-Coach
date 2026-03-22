import { NextResponse } from "next/server";
import { readMergedWorkoutPools } from "@/lib/server/workout-pools";

export async function GET() {
  const pools = readMergedWorkoutPools();
  return NextResponse.json({ pools });
}
