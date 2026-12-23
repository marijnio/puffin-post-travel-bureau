import { NextResponse } from "next/server";
import { z } from "zod";
import { seedDemoBureau } from "@/db/seed-data";
import { getFullBureauState } from "@/db/queries";

export const dynamic = "force-dynamic";

const SeedBodySchema = z.object({
  reset: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    let reset = false;
    try {
      const text = await req.text();
      if (text) {
        const parsed = SeedBodySchema.safeParse(JSON.parse(text));
        if (parsed.success && parsed.data.reset) {
          reset = true;
        }
      }
    } catch {
      // Allow empty POST body
    }
    const result = seedDemoBureau({ reset });
    return NextResponse.json({ result, state: getFullBureauState() });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to seed demo bureau" },
      { status: 500 }
    );
  }
}
