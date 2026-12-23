import crypto from "node:crypto";
import { asc, desc, eq } from "drizzle-orm";
import { getDb, getSqlite } from "@/db";
import {
  bureauSettings,
  chatMessages,
  familyDossier,
  researchJobs,
  tripNotes,
  tripPins,
  tripProposals,
  tripStamps,
  vettedStays,
} from "@/db/schema";
import { getPublicCapabilities } from "@/lib/env";
import type {
  ActivityPill,
  BaseVillage,
  BudgetTier,
  BureauSettingsDTO,
  BureauStateDTO,
  ChatMessageDTO,
  Citation,
  FamilyDossier,
  FamilyDossierPatch,
  ItineraryDay,
  PartnerKey,
  PastTrip,
  PinCategory,
  PipMood,
  RainyDayBackup,
  ResearchJobDTO,
  ResearchJobStatus,
  StampValue,
  StayOption,
  Traveler,
  TripNoteDTO,
  TripPinDTO,
  TripProposalDTO,
  TripProposalInput,
  TripStampDTO,
  VettedStayDTO,
  VettedStayInput,
} from "@/lib/schemas";

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}

export function generateTripCode(country: string, title: string): string {
  const letters = (title || country || "TRP")
    .replace(/[^A-Za-z]/g, "")
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, "X");
  const countRow = getSqlite()
    .prepare("SELECT COUNT(*) as c FROM trip_proposals")
    .get() as { c: number };
  const num = String((countRow?.c ?? 0) + 1).padStart(2, "0");
  return `${letters}-${num}`;
}

export function getBureauSettings(): BureauSettingsDTO {
  const db = getDb();
  const row = db
    .select()
    .from(bureauSettings)
    .where(eq(bureauSettings.id, 1))
    .get();
  if (!row) {
    return {
      partnerAName: "Alex",
      partnerBName: "Sam",
      soundEnabled: false,
      activeChatThreadId: "main-counter",
    };
  }
  return {
    partnerAName: row.partnerAName,
    partnerBName: row.partnerBName,
    soundEnabled: Boolean(row.soundEnabled),
    activeChatThreadId: row.activeChatThreadId,
  };
}

export function updateBureauSettings(
  patch: Partial<BureauSettingsDTO>
): BureauSettingsDTO {
  const db = getDb();
  const current = getBureauSettings();
  const next = {
    partnerAName: patch.partnerAName?.trim() || current.partnerAName,
    partnerBName: patch.partnerBName?.trim() || current.partnerBName,
    soundEnabled:
      typeof patch.soundEnabled === "boolean"
        ? patch.soundEnabled
        : current.soundEnabled,
    activeChatThreadId:
      patch.activeChatThreadId?.trim() || current.activeChatThreadId,
    updatedAt: new Date().toISOString(),
  };
  db.update(bureauSettings).set(next).where(eq(bureauSettings.id, 1)).run();
  return getBureauSettings();
}

export function getFamilyDossier(): FamilyDossier {
  const db = getDb();
  const row = db
    .select()
    .from(familyDossier)
    .where(eq(familyDossier.id, 1))
    .get();
  if (!row) {
    throw new Error("Family dossier singleton row missing");
  }
  return {
    travelers: safeParseJson<Traveler[]>(row.travelersJson, []),
    departureCity: row.departureCity,
    departureCountry: row.departureCountry,
    preferredTransport: safeParseJson<("car" | "train" | "flight")[]>(
      row.preferredTransportJson,
      ["car"]
    ),
    maxDriveHoursPerDay: row.maxDriveHoursPerDay,
    allowOvernightStopover: Boolean(row.allowOvernightStopover),
    targetWindow: row.targetWindow,
    durationDaysMin: row.durationDaysMin,
    durationDaysMax: row.durationDaysMax,
    budgetTier: (row.budgetTier as BudgetTier) || "mid_range",
    stayStyles: safeParseJson<string[]>(row.stayStylesJson, []),
    mustHaves: safeParseJson<string[]>(row.mustHavesJson, []),
    dealbreakers: safeParseJson<string[]>(row.dealbreakersJson, []),
    vibes: safeParseJson<string[]>(row.vibesJson, []),
    pastTrips: safeParseJson<PastTrip[]>(row.pastTripsJson, []),
    extraNotes: row.extraNotes,
  };
}

export function updateFamilyDossier(patch: FamilyDossierPatch): FamilyDossier {
  const db = getDb();
  const current = getFamilyDossier();
  const merged: FamilyDossier = {
    travelers: patch.travelers ?? current.travelers,
    departureCity: patch.departureCity ?? current.departureCity,
    departureCountry: patch.departureCountry ?? current.departureCountry,
    preferredTransport: patch.preferredTransport ?? current.preferredTransport,
    maxDriveHoursPerDay:
      patch.maxDriveHoursPerDay ?? current.maxDriveHoursPerDay,
    allowOvernightStopover:
      patch.allowOvernightStopover ?? current.allowOvernightStopover,
    targetWindow: patch.targetWindow ?? current.targetWindow,
    durationDaysMin: patch.durationDaysMin ?? current.durationDaysMin,
    durationDaysMax: patch.durationDaysMax ?? current.durationDaysMax,
    budgetTier: patch.budgetTier ?? current.budgetTier,
    stayStyles: patch.stayStyles ?? current.stayStyles,
    mustHaves: patch.mustHaves ?? current.mustHaves,
    dealbreakers: patch.dealbreakers ?? current.dealbreakers,
    vibes: patch.vibes ?? current.vibes,
    pastTrips: patch.pastTrips ?? current.pastTrips,
    extraNotes: patch.extraNotes ?? current.extraNotes,
  };

  if (merged.durationDaysMin > merged.durationDaysMax) {
    merged.durationDaysMax = merged.durationDaysMin;
  }

  db.update(familyDossier)
    .set({
      travelersJson: JSON.stringify(merged.travelers),
      departureCity: merged.departureCity,
      departureCountry: merged.departureCountry,
      preferredTransportJson: JSON.stringify(merged.preferredTransport),
      maxDriveHoursPerDay: merged.maxDriveHoursPerDay,
      allowOvernightStopover: merged.allowOvernightStopover,
      targetWindow: merged.targetWindow,
      durationDaysMin: merged.durationDaysMin,
      durationDaysMax: merged.durationDaysMax,
      budgetTier: merged.budgetTier,
      stayStylesJson: JSON.stringify(merged.stayStyles),
      mustHavesJson: JSON.stringify(merged.mustHaves),
      dealbreakersJson: JSON.stringify(merged.dealbreakers),
      vibesJson: JSON.stringify(merged.vibes),
      pastTripsJson: JSON.stringify(merged.pastTrips),
      extraNotes: merged.extraNotes,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(familyDossier.id, 1))
    .run();

  return merged;
}

function hydrateTripRow(
  row: typeof tripProposals.$inferSelect,
  pins: (typeof tripPins.$inferSelect)[],
  stays: (typeof vettedStays.$inferSelect)[],
  stamps: (typeof tripStamps.$inferSelect)[],
  notes: (typeof tripNotes.$inferSelect)[]
): TripProposalDTO {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    region: row.region,
    country: row.country,
    tagline: row.tagline,
    kidFitSummary: row.kidFitSummary,
    kidFitScore: row.kidFitScore,
    budgetTier: (row.budgetTier as BudgetTier) || "mid_range",
    stayStyleSummary: row.stayStyleSummary,
    driveTimeHours: row.driveTimeHours,
    driveDistanceKm: row.driveDistanceKm ?? null,
    driveSummary: row.driveSummary,
    midwayStopoverTown: row.midwayStopoverTown ?? null,
    midwayStopoverNotes: row.midwayStopoverNotes ?? null,
    summerWeatherNotes: row.summerWeatherNotes,
    crowdNotes: row.crowdNotes,
    centerLat: row.centerLat,
    centerLng: row.centerLng,
    baseVillages: safeParseJson<BaseVillage[]>(row.baseVillagesJson, []),
    stayOptions: safeParseJson<StayOption[]>(row.stayOptionsJson, []),
    itinerary: safeParseJson<ItineraryDay[]>(row.itineraryJson, []),
    rainyDayBackups: safeParseJson<RainyDayBackup[]>(row.rainyDayBackupsJson, []),
    citations: safeParseJson<Citation[]>(row.citationsJson, []),
    sourceType: row.sourceType as "seed" | "clerk_chat" | "deep_research",
    researchJobId: row.researchJobId ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    pins: pins
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(
        (p): TripPinDTO => ({
          id: p.id,
          tripId: p.tripId,
          name: p.name,
          category: p.category as PinCategory,
          description: p.description,
          address: p.address ?? null,
          lat: p.lat,
          lng: p.lng,
          googlePlaceId: p.googlePlaceId ?? null,
          rating: p.rating ?? null,
          userRatingCount: p.userRatingCount ?? null,
          googleMapsUri: p.googleMapsUri ?? null,
          enrichmentStatus: p.enrichmentStatus as
            | "seeded"
            | "enriched"
            | "unverified",
          sortOrder: p.sortOrder,
        })
      ),
    vettedStays: stays
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(
        (s): VettedStayDTO => ({
          id: s.id,
          tripId: s.tripId,
          title: s.title,
          sourceUrl: s.sourceUrl ?? null,
          provider: s.provider,
          locationName: s.locationName,
          verdict: s.verdict as "great_fit" | "good_with_caveats" | "skip",
          summary: s.summary,
          pros: safeParseJson<string[]>(s.prosJson, []),
          toddlerSafetyNotes: safeParseJson<string[]>(
            s.toddlerSafetyNotesJson,
            []
          ),
          hostQuestions: safeParseJson<string[]>(s.hostQuestionsJson, []),
          dossierConflicts: safeParseJson<string[]>(s.dossierConflictsJson, []),
          addedBy: s.addedBy as PartnerKey | "pip",
          createdAt: s.createdAt,
        })
      ),
    stamps: stamps.map(
      (st): TripStampDTO => ({
        partnerKey: st.partnerKey as PartnerKey,
        stamp: st.stamp as StampValue,
        updatedAt: st.updatedAt,
      })
    ),
    notes: notes
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(
        (n): TripNoteDTO => ({
          id: n.id,
          tripId: n.tripId,
          partnerKey: n.partnerKey as PartnerKey,
          content: n.content,
          createdAt: n.createdAt,
        })
      ),
  };
}

export function listTrips(): TripProposalDTO[] {
  const db = getDb();
  const rows = db
    .select()
    .from(tripProposals)
    .orderBy(desc(tripProposals.createdAt))
    .all();
  if (rows.length === 0) return [];

  const allPins = db.select().from(tripPins).all();
  const allStays = db.select().from(vettedStays).all();
  const allStamps = db.select().from(tripStamps).all();
  const allNotes = db.select().from(tripNotes).all();

  const pinsByTrip = new Map<string, (typeof tripPins.$inferSelect)[]>();
  const staysByTrip = new Map<string, (typeof vettedStays.$inferSelect)[]>();
  const stampsByTrip = new Map<string, (typeof tripStamps.$inferSelect)[]>();
  const notesByTrip = new Map<string, (typeof tripNotes.$inferSelect)[]>();

  for (const p of allPins) {
    const arr = pinsByTrip.get(p.tripId) ?? [];
    arr.push(p);
    pinsByTrip.set(p.tripId, arr);
  }
  for (const s of allStays) {
    const arr = staysByTrip.get(s.tripId) ?? [];
    arr.push(s);
    staysByTrip.set(s.tripId, arr);
  }
  for (const st of allStamps) {
    const arr = stampsByTrip.get(st.tripId) ?? [];
    arr.push(st);
    stampsByTrip.set(st.tripId, arr);
  }
  for (const n of allNotes) {
    const arr = notesByTrip.get(n.tripId) ?? [];
    arr.push(n);
    notesByTrip.set(n.tripId, arr);
  }

  return rows.map((row) =>
    hydrateTripRow(
      row,
      pinsByTrip.get(row.id) ?? [],
      staysByTrip.get(row.id) ?? [],
      stampsByTrip.get(row.id) ?? [],
      notesByTrip.get(row.id) ?? []
    )
  );
}

export function getTripById(id: string): TripProposalDTO | null {
  const db = getDb();
  const row = db
    .select()
    .from(tripProposals)
    .where(eq(tripProposals.id, id))
    .get();
  if (!row) return null;

  const pins = db.select().from(tripPins).where(eq(tripPins.tripId, id)).all();
  const stays = db
    .select()
    .from(vettedStays)
    .where(eq(vettedStays.tripId, id))
    .all();
  const stamps = db
    .select()
    .from(tripStamps)
    .where(eq(tripStamps.tripId, id))
    .all();
  const notes = db
    .select()
    .from(tripNotes)
    .where(eq(tripNotes.tripId, id))
    .all();

  return hydrateTripRow(row, pins, stays, stamps, notes);
}

export function createTripProposal(
  input: TripProposalInput,
  options?: {
    id?: string;
    sourceType?: "seed" | "clerk_chat" | "deep_research";
    researchJobId?: string | null;
    pinStatus?: "seeded" | "enriched" | "unverified";
  }
): TripProposalDTO {
  const db = getDb();
  const now = new Date().toISOString();
  const id = options?.id || generateId("trip");
  const code = input.code?.toUpperCase() || generateTripCode(input.country, input.title);

  db.insert(tripProposals)
    .values({
      id,
      code,
      title: input.title,
      region: input.region,
      country: input.country,
      tagline: input.tagline,
      kidFitSummary: input.kidFitSummary,
      kidFitScore: input.kidFitScore,
      budgetTier: input.budgetTier,
      stayStyleSummary: input.stayStyleSummary,
      driveTimeHours: input.driveTimeHours,
      driveDistanceKm: input.driveDistanceKm ?? null,
      driveSummary: input.driveSummary,
      midwayStopoverTown: input.midwayStopoverTown ?? null,
      midwayStopoverNotes: input.midwayStopoverNotes ?? null,
      summerWeatherNotes: input.summerWeatherNotes,
      crowdNotes: input.crowdNotes,
      centerLat: input.centerLat,
      centerLng: input.centerLng,
      baseVillagesJson: JSON.stringify(input.baseVillages),
      stayOptionsJson: JSON.stringify(input.stayOptions),
      itineraryJson: JSON.stringify(input.itinerary),
      rainyDayBackupsJson: JSON.stringify(input.rainyDayBackups),
      citationsJson: JSON.stringify(input.citations),
      sourceType: options?.sourceType ?? "clerk_chat",
      researchJobId: options?.researchJobId ?? null,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  if (input.pins && input.pins.length > 0) {
    input.pins.forEach((pin, idx) => {
      db.insert(tripPins)
        .values({
          id: generateId("pin"),
          tripId: id,
          name: pin.name,
          category: pin.category,
          description: pin.description ?? "",
          address: pin.address ?? null,
          lat: pin.lat,
          lng: pin.lng,
          googlePlaceId: null,
          rating: null,
          userRatingCount: null,
          googleMapsUri: pin.googleMapsUri ?? null,
          enrichmentStatus: options?.pinStatus ?? "unverified",
          sortOrder: idx,
        })
        .run();
    });
  }

  return getTripById(id)!;
}

export function deleteTripById(id: string): boolean {
  const result = getSqlite()
    .prepare("DELETE FROM trip_proposals WHERE id = ?")
    .run(id);
  return result.changes > 0;
}

export function addVettedStay(
  input: VettedStayInput,
  addedBy: PartnerKey | "pip" = "pip"
): VettedStayDTO {
  const db = getDb();
  const id = generateId("stay");
  const now = new Date().toISOString();

  db.insert(vettedStays)
    .values({
      id,
      tripId: input.tripId,
      title: input.title,
      sourceUrl: input.sourceUrl ?? null,
      provider: input.provider,
      locationName: input.locationName,
      verdict: input.verdict,
      summary: input.summary,
      prosJson: JSON.stringify(input.pros),
      toddlerSafetyNotesJson: JSON.stringify(input.toddlerSafetyNotes),
      hostQuestionsJson: JSON.stringify(input.hostQuestions),
      dossierConflictsJson: JSON.stringify(input.dossierConflicts),
      addedBy,
      createdAt: now,
    })
    .run();

  return {
    id,
    tripId: input.tripId,
    title: input.title,
    sourceUrl: input.sourceUrl ?? null,
    provider: input.provider,
    locationName: input.locationName,
    verdict: input.verdict,
    summary: input.summary,
    pros: input.pros,
    toddlerSafetyNotes: input.toddlerSafetyNotes,
    hostQuestions: input.hostQuestions,
    dossierConflicts: input.dossierConflicts,
    addedBy,
    createdAt: now,
  };
}

export function upsertTripStamp(
  tripId: string,
  partnerKey: PartnerKey,
  stamp: StampValue | null
): TripStampDTO[] {
  const sqlite = getSqlite();
  const now = new Date().toISOString();

  if (stamp === null) {
    sqlite
      .prepare("DELETE FROM trip_stamps WHERE trip_id = ? AND partner_key = ?")
      .run(tripId, partnerKey);
  } else {
    sqlite
      .prepare(
        `INSERT INTO trip_stamps (id, trip_id, partner_key, stamp, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(trip_id, partner_key) DO UPDATE SET stamp = excluded.stamp, updated_at = excluded.updated_at`
      )
      .run(generateId("stamp"), tripId, partnerKey, stamp, now);
  }

  return getDb()
    .select()
    .from(tripStamps)
    .where(eq(tripStamps.tripId, tripId))
    .all()
    .map((s) => ({
      partnerKey: s.partnerKey as PartnerKey,
      stamp: s.stamp as StampValue,
      updatedAt: s.updatedAt,
    }));
}

export function addTripNote(
  tripId: string,
  partnerKey: PartnerKey,
  content: string
): TripNoteDTO {
  const db = getDb();
  const id = generateId("note");
  const now = new Date().toISOString();
  db.insert(tripNotes)
    .values({ id, tripId, partnerKey, content: content.trim(), createdAt: now })
    .run();
  return { id, tripId, partnerKey, content: content.trim(), createdAt: now };
}

export function deleteTripNote(noteId: string, tripId: string): boolean {
  const result = getSqlite()
    .prepare("DELETE FROM trip_notes WHERE id = ? AND trip_id = ?")
    .run(noteId, tripId);
  return result.changes > 0;
}

export function listChatMessages(threadId: string): ChatMessageDTO[] {
  const db = getDb();
  return db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.threadId, threadId))
    .orderBy(asc(chatMessages.createdAt))
    .all()
    .map(
      (m): ChatMessageDTO => ({
        id: m.id,
        threadId: m.threadId,
        role: m.role as "user" | "assistant",
        partnerKey: (m.partnerKey as PartnerKey | null) ?? null,
        content: m.content,
        mood: (m.mood as PipMood | null) ?? null,
        interactionId: m.interactionId ?? null,
        activityPills: safeParseJson<ActivityPill[]>(m.activityPillsJson, []),
        quickReplies: safeParseJson<string[]>(m.quickRepliesJson, []),
        citations: safeParseJson<Citation[]>(m.citationsJson, []),
        tripContextId: m.tripContextId ?? null,
        createdAt: m.createdAt,
      })
    );
}

export function appendChatMessage(msg: {
  threadId: string;
  role: "user" | "assistant";
  partnerKey?: PartnerKey | null;
  content: string;
  mood?: PipMood | null;
  interactionId?: string | null;
  activityPills?: ActivityPill[];
  quickReplies?: string[];
  citations?: Citation[];
  tripContextId?: string | null;
}): ChatMessageDTO {
  const db = getDb();
  const id = generateId("msg");
  const createdAt = new Date().toISOString();
  db.insert(chatMessages)
    .values({
      id,
      threadId: msg.threadId,
      role: msg.role,
      partnerKey: msg.partnerKey ?? null,
      content: msg.content,
      mood: msg.mood ?? null,
      interactionId: msg.interactionId ?? null,
      activityPillsJson: JSON.stringify(msg.activityPills ?? []),
      quickRepliesJson: JSON.stringify(msg.quickReplies ?? []),
      citationsJson: JSON.stringify(msg.citations ?? []),
      tripContextId: msg.tripContextId ?? null,
      createdAt,
    })
    .run();

  return {
    id,
    threadId: msg.threadId,
    role: msg.role,
    partnerKey: msg.partnerKey ?? null,
    content: msg.content,
    mood: msg.mood ?? null,
    interactionId: msg.interactionId ?? null,
    activityPills: msg.activityPills ?? [],
    quickReplies: msg.quickReplies ?? [],
    citations: msg.citations ?? [],
    tripContextId: msg.tripContextId ?? null,
    createdAt,
  };
}

export function getLatestInteractionId(threadId: string): string | null {
  const row = getSqlite()
    .prepare(
      `SELECT interaction_id FROM chat_messages
       WHERE thread_id = ? AND role = 'assistant' AND interaction_id IS NOT NULL
       ORDER BY created_at DESC LIMIT 1`
    )
    .get(threadId) as { interaction_id: string } | undefined;
  return row?.interaction_id ?? null;
}

export function mapResearchJobRow(
  row: typeof researchJobs.$inferSelect
): ResearchJobDTO {
  return {
    id: row.id,
    interactionId: row.interactionId ?? null,
    planInteractionId: row.planInteractionId ?? null,
    status: row.status as ResearchJobStatus,
    prompt: row.prompt,
    planText: row.planText ?? null,
    thinkingSummary: row.thinkingSummary ?? null,
    rawReport: row.rawReport ?? null,
    createdTripIds: safeParseJson<string[]>(row.createdTripIdsJson, []),
    errorMessage: row.errorMessage ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function listResearchJobs(): ResearchJobDTO[] {
  const db = getDb();
  return db
    .select()
    .from(researchJobs)
    .orderBy(desc(researchJobs.createdAt))
    .all()
    .map(mapResearchJobRow);
}

export function getResearchJobById(id: string): ResearchJobDTO | null {
  const db = getDb();
  const row = db
    .select()
    .from(researchJobs)
    .where(eq(researchJobs.id, id))
    .get();
  return row ? mapResearchJobRow(row) : null;
}

export function getFullBureauState(): BureauStateDTO {
  const settings = getBureauSettings();
  return {
    settings,
    dossier: getFamilyDossier(),
    trips: listTrips(),
    chatMessages: listChatMessages(settings.activeChatThreadId),
    researchJobs: listResearchJobs(),
    capabilities: getPublicCapabilities(),
  };
}
