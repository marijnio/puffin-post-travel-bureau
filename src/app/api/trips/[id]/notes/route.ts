import { NextResponse } from "next/server";
import { z } from "zod";
import { addTripNote, deleteTripNote, getTripById } from "@/db/queries";
import { PartnerKeySchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

const NoteBodySchema = z.object({
  partnerKey: PartnerKeySchema,
  content: z.string().min(1).max(600),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!getTripById(id)) {
    return NextResponse.json({ error: "Trip brochure not found" }, { status: 404 });
  }
  const body = await req.json();
  const parsed = NoteBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please write a short note first.", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const note = addTripNote(id, parsed.data.partnerKey, parsed.data.content);
  return NextResponse.json({ note }, { status: 201 });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const noteId = new URL(req.url).searchParams.get("noteId");
  if (!noteId) {
    return NextResponse.json({ error: "Missing noteId" }, { status: 400 });
  }
  const deleted = deleteTripNote(noteId, id);
  if (!deleted) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
