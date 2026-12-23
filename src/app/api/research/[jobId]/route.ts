import { NextResponse } from "next/server";
import { listTrips } from "@/db/queries";
import { MissingApiKeyError } from "@/lib/gemini/client";
import { pollResearchJob } from "@/lib/gemini/research";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await context.params;
    const job = await pollResearchJob(jobId);
    const createdTrips =
      job.status === "completed" && job.createdTripIds.length > 0
        ? listTrips().filter((t) => job.createdTripIds.includes(t.id))
        : [];
    return NextResponse.json({ job, createdTrips });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { error: err.message, code: "MISSING_API_KEY" },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to poll research job" },
      { status: 500 }
    );
  }
}
