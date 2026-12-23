import { NextResponse } from "next/server";
import { getFamilyDossier, updateFamilyDossier } from "@/db/queries";
import { FamilyDossierPatchSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ dossier: getFamilyDossier() });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to read dossier" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const parsed = FamilyDossierPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid Family Passport data", issues: parsed.error.issues },
        { status: 400 }
      );
    }
    const dossier = updateFamilyDossier(parsed.data);
    return NextResponse.json({ dossier });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update dossier" },
      { status: 500 }
    );
  }
}
