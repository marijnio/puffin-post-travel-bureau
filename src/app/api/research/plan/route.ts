import { NextResponse } from "next/server";
import { z } from "zod";
import { MissingApiKeyError } from "@/lib/gemini/client";
import { createOrRefineResearchPlan } from "@/lib/gemini/research";

export const dynamic = "force-dynamic";

const PlanBodySchema = z.object({
  prompt: z.string().min(5).max(1500).optional(),
  jobId: z.string().optional(),
  tweakFeedback: z.string().min(2).max(1000).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = PlanBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please describe your scouting mission (at least 5 characters)." },
        { status: 400 }
      );
    }

    if (!parsed.data.jobId && !parsed.data.prompt) {
      return NextResponse.json(
        { error: "Please provide a scouting mission prompt." },
        { status: 400 }
      );
    }

    const job = await createOrRefineResearchPlan({
      prompt: parsed.data.prompt || "",
      jobId: parsed.data.jobId,
      tweakFeedback: parsed.data.tweakFeedback,
    });
    return NextResponse.json({ job }, { status: 201 });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { error: err.message, code: "MISSING_API_KEY" },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to plan research mission" },
      { status: 500 }
    );
  }
}
