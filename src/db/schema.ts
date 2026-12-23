import {
  sqliteTable,
  text,
  integer,
  real,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const bureauSettings = sqliteTable("bureau_settings", {
  id: integer("id").primaryKey(),
  partnerAName: text("partner_a_name").notNull().default("Alex"),
  partnerBName: text("partner_b_name").notNull().default("Sam"),
  soundEnabled: integer("sound_enabled", { mode: "boolean" }).notNull().default(false),
  activeChatThreadId: text("active_chat_thread_id").notNull().default("main-counter"),
  updatedAt: text("updated_at").notNull(),
});

export const familyDossier = sqliteTable("family_dossier", {
  id: integer("id").primaryKey(),
  travelersJson: text("travelers_json").notNull(),
  departureCity: text("departure_city").notNull().default("Utrecht"),
  departureCountry: text("departure_country").notNull().default("Netherlands"),
  preferredTransportJson: text("preferred_transport_json").notNull(),
  maxDriveHoursPerDay: real("max_drive_hours_per_day").notNull().default(6.5),
  allowOvernightStopover: integer("allow_overnight_stopover", { mode: "boolean" })
    .notNull()
    .default(true),
  targetWindow: text("target_window").notNull().default("July – August 2027"),
  durationDaysMin: integer("duration_days_min").notNull().default(10),
  durationDaysMax: integer("duration_days_max").notNull().default(14),
  budgetTier: text("budget_tier").notNull().default("mid_range"),
  stayStylesJson: text("stay_styles_json").notNull(),
  mustHavesJson: text("must_haves_json").notNull(),
  dealbreakersJson: text("dealbreakers_json").notNull(),
  vibesJson: text("vibes_json").notNull(),
  pastTripsJson: text("past_trips_json").notNull(),
  extraNotes: text("extra_notes").notNull().default(""),
  updatedAt: text("updated_at").notNull(),
});

export const tripProposals = sqliteTable("trip_proposals", {
  id: text("id").primaryKey(),
  code: text("code").notNull(),
  title: text("title").notNull(),
  region: text("region").notNull(),
  country: text("country").notNull(),
  tagline: text("tagline").notNull(),
  kidFitSummary: text("kid_fit_summary").notNull(),
  kidFitScore: integer("kid_fit_score").notNull().default(4),
  budgetTier: text("budget_tier").notNull().default("mid_range"),
  stayStyleSummary: text("stay_style_summary").notNull(),
  driveTimeHours: real("drive_time_hours").notNull(),
  driveDistanceKm: integer("drive_distance_km"),
  driveSummary: text("drive_summary").notNull().default(""),
  midwayStopoverTown: text("midway_stopover_town"),
  midwayStopoverNotes: text("midway_stopover_notes"),
  summerWeatherNotes: text("summer_weather_notes").notNull().default(""),
  crowdNotes: text("crowd_notes").notNull().default(""),
  centerLat: real("center_lat").notNull(),
  centerLng: real("center_lng").notNull(),
  baseVillagesJson: text("base_villages_json").notNull().default("[]"),
  stayOptionsJson: text("stay_options_json").notNull().default("[]"),
  itineraryJson: text("itinerary_json").notNull().default("[]"),
  rainyDayBackupsJson: text("rainy_day_backups_json").notNull().default("[]"),
  citationsJson: text("citations_json").notNull().default("[]"),
  sourceType: text("source_type").notNull().default("clerk_chat"),
  researchJobId: text("research_job_id"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const tripPins = sqliteTable("trip_pins", {
  id: text("id").primaryKey(),
  tripId: text("trip_id")
    .notNull()
    .references(() => tripProposals.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull().default(""),
  address: text("address"),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  googlePlaceId: text("google_place_id"),
  rating: real("rating"),
  userRatingCount: integer("user_rating_count"),
  googleMapsUri: text("google_maps_uri"),
  enrichmentStatus: text("enrichment_status").notNull().default("unverified"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const vettedStays = sqliteTable("vetted_stays", {
  id: text("id").primaryKey(),
  tripId: text("trip_id")
    .notNull()
    .references(() => tripProposals.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  sourceUrl: text("source_url"),
  provider: text("provider").notNull().default("Listing"),
  locationName: text("location_name").notNull().default(""),
  verdict: text("verdict").notNull().default("good_with_caveats"),
  summary: text("summary").notNull(),
  prosJson: text("pros_json").notNull().default("[]"),
  toddlerSafetyNotesJson: text("toddler_safety_notes_json").notNull().default("[]"),
  hostQuestionsJson: text("host_questions_json").notNull().default("[]"),
  dossierConflictsJson: text("dossier_conflicts_json").notNull().default("[]"),
  addedBy: text("added_by").notNull().default("pip"),
  createdAt: text("created_at").notNull(),
});

export const tripStamps = sqliteTable(
  "trip_stamps",
  {
    id: text("id").primaryKey(),
    tripId: text("trip_id")
      .notNull()
      .references(() => tripProposals.id, { onDelete: "cascade" }),
    partnerKey: text("partner_key").notNull(),
    stamp: text("stamp").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    uniqueIndex("trip_stamps_trip_partner_idx").on(table.tripId, table.partnerKey),
  ]
);

export const tripNotes = sqliteTable("trip_notes", {
  id: text("id").primaryKey(),
  tripId: text("trip_id")
    .notNull()
    .references(() => tripProposals.id, { onDelete: "cascade" }),
  partnerKey: text("partner_key").notNull(),
  content: text("content").notNull(),
  createdAt: text("created_at").notNull(),
});

export const chatMessages = sqliteTable("chat_messages", {
  id: text("id").primaryKey(),
  threadId: text("thread_id").notNull(),
  role: text("role").notNull(),
  partnerKey: text("partner_key"),
  content: text("content").notNull(),
  mood: text("mood"),
  interactionId: text("interaction_id"),
  activityPillsJson: text("activity_pills_json").notNull().default("[]"),
  quickRepliesJson: text("quick_replies_json").notNull().default("[]"),
  citationsJson: text("citations_json").notNull().default("[]"),
  tripContextId: text("trip_context_id"),
  createdAt: text("created_at").notNull(),
});

export const researchJobs = sqliteTable("research_jobs", {
  id: text("id").primaryKey(),
  interactionId: text("interaction_id"),
  planInteractionId: text("plan_interaction_id"),
  status: text("status").notNull().default("planning"),
  prompt: text("prompt").notNull(),
  planText: text("plan_text"),
  thinkingSummary: text("thinking_summary"),
  rawReport: text("raw_report"),
  createdTripIdsJson: text("created_trip_ids_json").notNull().default("[]"),
  errorMessage: text("error_message"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
