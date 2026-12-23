import { NextResponse } from "next/server";
import { listResearchJobs } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ jobs: listResearchJobs() });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to list research jobs" },
      { status: 500 }
    );
  }
}
