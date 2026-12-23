import { NextResponse } from "next/server";
import { z } from "zod";
import { getTripById } from "@/db/queries";
import { runListingVetting } from "@/lib/gemini/clerk";
import { MissingApiKeyError } from "@/lib/gemini/client";
import { PartnerKeySchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

const VetBodySchema = z
  .object({
    listingUrl: z.string().url().optional().or(z.literal("")),
    notes: z.string().max(4000).optional(),
    partnerKey: PartnerKeySchema.default("partner_a"),
  })
  .refine(
    (d) => Boolean((d.listingUrl && d.listingUrl.trim()) || (d.notes && d.notes.trim())),
    { message: "Please paste a listing URL or short description." }
  );

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!getTripById(id)) {
      return NextResponse.json({ error: "Trip brochure not found" }, { status: 404 });
    }
    const body = await req.json();
    const parsed = VetBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid listing input" },
        { status: 400 }
      );
    }
    const outcome = await runListingVetting({
      tripId: id,
      listingUrl: parsed.data.listingUrl?.trim() || undefined,
      notes: parsed.data.notes?.trim() || undefined,
      partnerKey: parsed.data.partnerKey,
    });
    const updatedTrip = getTripById(id);
    return NextResponse.json({ ...outcome, trip: updatedTrip });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { error: err.message, code: "MISSING_API_KEY" },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to vet listing" },
      { status: 500 }
    );
  }
}
