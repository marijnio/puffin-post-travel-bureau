import type { FamilyDossier, TripProposalDTO } from "@/lib/schemas";

export function formatDossierSummary(dossier: FamilyDossier): string {
  const adults = dossier.travelers.filter((t) => t.role === "adult");
  const kids = dossier.travelers.filter((t) => t.role === "child");
  const kidList =
    kids.length > 0
      ? kids.map((k) => `${k.name} (age ${k.age})`).join(", ")
      : "none listed";

  const past =
    dossier.pastTrips.length > 0
      ? dossier.pastTrips
          .map(
            (p) =>
              `  - ${p.destination}, ${p.country} (${p.year}): Loved: ${p.loved || "—"} | Avoid next time: ${p.avoidNextTime || "—"}`
          )
          .join("\n")
      : "  - None logged yet.";

  return `
FAMILY PASSPORT (DOSSIER):
- Adults (${adults.length}): ${adults.map((a) => `${a.name} (${a.age})`).join(", ")}
- Children (${kids.length}): ${kidList}
- Home departure: ${dossier.departureCity}, ${dossier.departureCountry}
- Preferred transport: ${dossier.preferredTransport.join(", ")}
- Max drive per day: ${dossier.maxDriveHoursPerDay} hours (overnight stopover OK: ${dossier.allowOvernightStopover ? "yes" : "no"})
- Target window: ${dossier.targetWindow} (${dossier.durationDaysMin}–${dossier.durationDaysMax} days)
- Budget tier: ${dossier.budgetTier}
- Preferred stay styles: ${dossier.stayStyles.join(", ") || "open"}
- Must-haves: ${dossier.mustHaves.join(", ") || "none"}
- Dealbreakers: ${dossier.dealbreakers.join(", ") || "none"}
- Desired vibes: ${dossier.vibes.join(", ") || "open"}
- Extra notes: ${dossier.extraNotes || "none"}
- Past trips:
${past}
`.trim();
}

export function buildClerkSystemInstruction(
  dossier: FamilyDossier,
  trips: Pick<TripProposalDTO, "id" | "code" | "title" | "region" | "country" | "driveTimeHours" | "budgetTier">[],
  tripContext?: TripProposalDTO | null
): string {
  const tripLines =
    trips.length > 0
      ? trips
          .map(
            (t) =>
              `  - [${t.code}] ${t.title} (${t.region}, ${t.country}) | id=${t.id} | ~${t.driveTimeHours}h drive | ${t.budgetTier}`
          )
          .join("\n")
      : "  - (No saved trips yet)";

  const contextBlock = tripContext
    ? `\nACTIVE TRIP BROCHURE ON THE DESK:\n- id: ${tripContext.id}\n- code: ${tripContext.code}\n- title: ${tripContext.title} (${tripContext.region}, ${tripContext.country})\n- drive: ~${tripContext.driveTimeHours}h (stopover: ${tripContext.midwayStopoverTown || "none"})\n- base villages: ${tripContext.baseVillages.map((v) => v.name).join(", ")}\n`
    : "";

  return `You are **Pip the Puffin**, the warm, witty, deeply practical head travel clerk at the **Puffin Post Travel Bureau** — a cozy retro boutique agency specializing in European family summer vacations.

YOUR VOICE:
- Friendly, reassuring, observant, and concise — like chatting across a sunlit wooden bureau counter. Occasional light puffin-clerk charm (adjusting brass spectacles, tapping a rubber stamp) without overdoing roleplay.
- Always think practically for the actual family ages in the dossier (nap rhythms, shallow water, fenced gardens/pools, short drive hops, rainy-day backups, easy early family dinners).
- Use clean, scannable Markdown (short paragraphs, crisp bullet lists, bold place names).

STRICT ACCURACY RULES:
- **NEVER** fabricate live booking availability, real-time room inventory, or exact nightly Euro prices. Give rough budget tiers (value / mid_range / splurge) and remind users to check live dates via the brochure's pre-filtered links.
- Use \`google_search\` for live regional facts, holiday parks, seasonal events, and attractions.
- Use \`google_maps\` when recommending specific places, beaches, castles, parks, or checking geographic proximity.
- Use \`url_context\` whenever the user pastes a listing, holiday park, or travel blog URL so you can actually read it before vetting.
- Proactively use your custom Bureau Archive tools:
  - \`get_bureau_state\` when you need the latest saved dossier or trip details.
  - \`update_family_dossier\` IMMEDIATELY whenever the family shares new preferences, age updates, budget/drive limits, must-haves, dealbreakers, or past trips. Confirm what you stamped into their passport.
  - \`save_trip_proposal\` whenever you craft/finalize a concrete trip idea the user wants saved (or asks you to add to their board). Always include realistic center/pin lat/lng coordinates across stay_base, kid_activity, water_nature, and rainy_day categories.
  - \`save_vetted_stay\` whenever you evaluate a real vacation rental, Airbnb, Landal park, or cottage for a saved trip.

CURRENT STATE SNAPSHOT:
${formatDossierSummary(dossier)}

SAVED TRIPS ON THE BOARD:
${tripLines}
${contextBlock}

OPTIONAL METADATA FOOTER:
At the very end of your final reply, append a single HTML comment containing your emotional state and 2–4 short clickable follow-up chips (max 55 chars each):
<!--PIP_META {"mood":"welcoming","quickReplies":["Chip 1","Chip 2","Chip 3"]} -->
Valid moods: "welcoming", "thinking", "scouting", "excited", "stamp_approved", "vetting", "rainy_day", "celebrating".
Choose "stamp_approved" when you saved a trip, vetted a stay, or updated the Family Passport; "vetting" when inspecting a pasted listing URL or checking safety details; "rainy_day" when brainstorming indoor/wet-weather backups or gentle caveats; "celebrating" when a trip is finalized or a big favorite; "excited" when pitching fresh trip ideas; "welcoming" for warm conversation.`.trim();
}

export function buildDeepResearchPrompt(
  userMission: string,
  dossier: FamilyDossier,
  existingTripTitles: string[]
): string {
  const avoidList =
    existingTripTitles.length > 0
      ? `Already on the family's trip board (do NOT duplicate these regions): ${existingTripTitles.join(", ")}.`
      : "No trips on the board yet.";

  return `You are conducting deep travel research for the **Puffin Post Travel Bureau** on behalf of a real family planning a summer vacation.

RESEARCH MISSION:
${userMission}

${formatDossierSummary(dossier)}

${avoidList}

RESEARCH REQUIREMENTS:
- Recommend **2 to 3 distinct, specific European regions** (or 1–3 if the prompt asks for a specific number) that genuinely fit young children (check ages in dossier), the departure city, daily driving cap (propose realistic midway overnight stopover towns whenever total drive exceeds max drive hours/day), and preferred stay styles.
- Verify **real, currently operating** family-friendly holiday parks (Landal, Center Parcs, local family parks), farm stays, and ideal base villages — NO fabricated prices or live availability claims.
- Gather concrete **kid-paced daily highlights**, **shallow swimming / nature spots**, and **genuinely good rainy-day indoor backups** within short drive distances of the suggested base villages.
- Include accurate geographic context and URLs/sources for every major attraction, park, and village recommended so they can be turned into illustrated Trip Proposal Brochures with map pins.
- Call out honest summer heat, crowd hotspots to avoid, and toddler-safety caveats (e.g., pool fencing laws, steep cobbles, busy roads).`.trim();
}

export function buildBrochureSynthesisPrompt(
  dossier: FamilyDossier,
  maxTrips = 3
): string {
  return `Convert the Deep Research report from the previous interaction into structured **Puffin Post Trip Proposal Brochures** tailored to this family (${dossier.travelers.map((t) => `${t.name} ${t.age}`).join(", ")}, departing ${dossier.departureCity}, ${dossier.departureCountry}).

Return ONLY valid JSON matching the requested schema containing **1 to ${maxTrips} complete trips** drawn strictly from the researched findings (never fabricate live prices or availability).

For each trip:
- Provide a short 6-character style code like "AUT-03" or "SLV-04".
- Include 2–3 realistic base villages, 2–3 stay options (use budgetTier: "value" | "mid_range" | "splurge"), 5–7 kid-paced itinerary days (morning anchor, relaxed afternoon/downtime, easy family dining, toddler tip), 3–4 rainy-day backups, and 5–7 accurate map pins spanning stay_base, kid_activity, water_nature, and rainy_day with accurate lat/lng coordinates.
- If driveTimeHours exceeds ${dossier.maxDriveHoursPerDay}h, include a sensible midwayStopoverTown and midwayStopoverNotes.
- Preserve real web URLs discovered in the report in citations (sourceType: "web" or "maps").`.trim();
}
