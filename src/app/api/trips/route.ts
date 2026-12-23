import { NextResponse } from "next/server";
import { createTripProposal, listTrips } from "@/db/queries";
import { enrichTripPins } from "@/lib/google-places";
import { TripProposalInputSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ trips: listTrips() });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to list trips" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = TripProposalInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid trip proposal", issues: parsed.error.issues },
        { status: 400 }
      );
    }
    const created = createTripProposal(parsed.data, {
      sourceType: "clerk_chat",
      pinStatus: "unverified",
    });
    await enrichTripPins(created.id, `${created.region}, ${created.country}`);
    return NextResponse.json({ trip: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create trip" },
      { status: 500 }
    );
  }
}
