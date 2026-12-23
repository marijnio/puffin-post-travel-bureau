import { NextResponse } from "next/server";
import { z } from "zod";
import { getTripById, upsertTripStamp } from "@/db/queries";
import { PartnerKeySchema, StampValueSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

const StampBodySchema = z.object({
  partnerKey: PartnerKeySchema,
  stamp: StampValueSchema.nullable(),
});

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!getTripById(id)) {
    return NextResponse.json({ error: "Trip brochure not found" }, { status: 404 });
  }
  const body = await req.json();
  const parsed = StampBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid stamp payload", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const stamps = upsertTripStamp(id, parsed.data.partnerKey, parsed.data.stamp);
  return NextResponse.json({ stamps });
}
