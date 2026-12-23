import { NextResponse } from "next/server";
import { z } from "zod";
import { getFullBureauState, updateBureauSettings } from "@/db/queries";

export const dynamic = "force-dynamic";

const PatchSettingsSchema = z.object({
  partnerAName: z.string().min(1).max(40).optional(),
  partnerBName: z.string().min(1).max(40).optional(),
  soundEnabled: z.boolean().optional(),
  activeChatThreadId: z.string().min(1).max(80).optional(),
});

export async function GET() {
  try {
    return NextResponse.json(getFullBureauState());
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load bureau state" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const parsed = PatchSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid settings", issues: parsed.error.issues },
        { status: 400 }
      );
    }
    const settings = updateBureauSettings(parsed.data);
    return NextResponse.json({ settings });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update settings" },
      { status: 500 }
    );
  }
}
