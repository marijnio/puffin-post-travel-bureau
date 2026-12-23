import { NextResponse } from "next/server";
import { deleteTripById, getTripById } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const trip = getTripById(id);
  if (!trip) {
    return NextResponse.json({ error: "Trip brochure not found" }, { status: 404 });
  }
  return NextResponse.json({ trip });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const deleted = deleteTripById(id);
  if (!deleted) {
    return NextResponse.json({ error: "Trip brochure not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
