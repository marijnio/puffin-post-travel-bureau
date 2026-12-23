import { NextResponse } from "next/server";
import { z } from "zod";
import { MissingApiKeyError } from "@/lib/gemini/client";
import { approveAndStartResearch } from "@/lib/gemini/research";

export const dynamic = "force-dynamic";

const StartBodySchema = z.object({
  jobId: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = StartBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Missing jobId" }, { status: 400 });
    }
    const job = await approveAndStartResearch(parsed.data.jobId);
    return NextResponse.json({ job });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { error: err.message, code: "MISSING_API_KEY" },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to start research mission" },
      { status: 500 }
    );
  }
}
