import type Database from "better-sqlite3";
import type { FamilyDossier } from "@/lib/schemas";

export const DEFAULT_DOSSIER: FamilyDossier = {
  travelers: [
    { id: "adult-1", name: "Alex", role: "adult", age: 36 },
    { id: "adult-2", name: "Sam", role: "adult", age: 35 },
    { id: "child-1", name: "Milo", role: "child", age: 6 },
    { id: "child-2", name: "Nora", role: "child", age: 3 },
  ],
  departureCity: "Utrecht",
  departureCountry: "Netherlands",
  preferredTransport: ["car"],
  maxDriveHoursPerDay: 6.5,
  allowOvernightStopover: true,
  targetWindow: "July – August 2027",
  durationDaysMin: 10,
  durationDaysMax: 14,
  budgetTier: "mid_range",
  stayStyles: ["Holiday Parks", "Vacation Homes", "Farm Stays"],
  mustHaves: [
    "Separate bedrooms",
    "Fenced garden or patio",
    "Kid-safe pool or shallow lake",
    "Dishwasher",
  ],
  dealbreakers: [
    "Steep unfenced drops",
    "Busy main road frontage",
    "Long daily drives over 6.5h without a break",
  ],
  vibes: [
    "Lakes",
    "Gentle mountains",
    "Castles",
    "Charming villages",
    "Rainy-day backups",
  ],
  pastTrips: [
    {
      id: "past-austria-2025",
      destination: "Salzburgerland",
      country: "Austria",
      year: 2025,
      loved:
        "Alpine summer toboggan, cow pastures, family-run chalets with playgrounds, crisp morning air and zero rush.",
      avoidNextTime:
        "Long hairpin climbs when the toddler needed a nap, and steep terraces without railings.",
    },
  ],
  extraNotes:
    "Best daily rhythm: one relaxed morning anchor activity, quiet afternoon pool/nap downtime, easy early family dinner (17:30–18:30).",
};

/**
 * Idempotently creates all SQLite tables and default singleton records so
 * `npm install && npm run dev` works immediately on macOS with zero migrations.
 */
export function initializeDatabase(sqlite: Database.Database) {
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS bureau_settings (
      id INTEGER PRIMARY KEY,
      partner_a_name TEXT NOT NULL DEFAULT 'Alex',
      partner_b_name TEXT NOT NULL DEFAULT 'Sam',
      sound_enabled INTEGER NOT NULL DEFAULT 0,
      active_chat_thread_id TEXT NOT NULL DEFAULT 'main-counter',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS family_dossier (
      id INTEGER PRIMARY KEY,
      travelers_json TEXT NOT NULL,
      departure_city TEXT NOT NULL DEFAULT 'Utrecht',
      departure_country TEXT NOT NULL DEFAULT 'Netherlands',
      preferred_transport_json TEXT NOT NULL,
      max_drive_hours_per_day REAL NOT NULL DEFAULT 6.5,
      allow_overnight_stopover INTEGER NOT NULL DEFAULT 1,
      target_window TEXT NOT NULL DEFAULT 'July – August 2027',
      duration_days_min INTEGER NOT NULL DEFAULT 10,
      duration_days_max INTEGER NOT NULL DEFAULT 14,
      budget_tier TEXT NOT NULL DEFAULT 'mid_range',
      stay_styles_json TEXT NOT NULL,
      must_haves_json TEXT NOT NULL,
      dealbreakers_json TEXT NOT NULL,
      vibes_json TEXT NOT NULL,
      past_trips_json TEXT NOT NULL,
      extra_notes TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS trip_proposals (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      region TEXT NOT NULL,
      country TEXT NOT NULL,
      tagline TEXT NOT NULL,
      kid_fit_summary TEXT NOT NULL,
      kid_fit_score INTEGER NOT NULL DEFAULT 4,
      budget_tier TEXT NOT NULL DEFAULT 'mid_range',
      stay_style_summary TEXT NOT NULL,
      drive_time_hours REAL NOT NULL,
      drive_distance_km INTEGER,
      drive_summary TEXT NOT NULL DEFAULT '',
      midway_stopover_town TEXT,
      midway_stopover_notes TEXT,
      summer_weather_notes TEXT NOT NULL DEFAULT '',
      crowd_notes TEXT NOT NULL DEFAULT '',
      center_lat REAL NOT NULL,
      center_lng REAL NOT NULL,
      base_villages_json TEXT NOT NULL DEFAULT '[]',
      stay_options_json TEXT NOT NULL DEFAULT '[]',
      itinerary_json TEXT NOT NULL DEFAULT '[]',
      rainy_day_backups_json TEXT NOT NULL DEFAULT '[]',
      citations_json TEXT NOT NULL DEFAULT '[]',
      source_type TEXT NOT NULL DEFAULT 'clerk_chat',
      research_job_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS trip_pins (
      id TEXT PRIMARY KEY,
      trip_id TEXT NOT NULL REFERENCES trip_proposals(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      address TEXT,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      google_place_id TEXT,
      rating REAL,
      user_rating_count INTEGER,
      google_maps_uri TEXT,
      enrichment_status TEXT NOT NULL DEFAULT 'unverified',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS vetted_stays (
      id TEXT PRIMARY KEY,
      trip_id TEXT NOT NULL REFERENCES trip_proposals(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      source_url TEXT,
      provider TEXT NOT NULL DEFAULT 'Listing',
      location_name TEXT NOT NULL DEFAULT '',
      verdict TEXT NOT NULL DEFAULT 'good_with_caveats',
      summary TEXT NOT NULL,
      pros_json TEXT NOT NULL DEFAULT '[]',
      toddler_safety_notes_json TEXT NOT NULL DEFAULT '[]',
      host_questions_json TEXT NOT NULL DEFAULT '[]',
      dossier_conflicts_json TEXT NOT NULL DEFAULT '[]',
      added_by TEXT NOT NULL DEFAULT 'pip',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS trip_stamps (
      id TEXT PRIMARY KEY,
      trip_id TEXT NOT NULL REFERENCES trip_proposals(id) ON DELETE CASCADE,
      partner_key TEXT NOT NULL,
      stamp TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(trip_id, partner_key)
    );

    CREATE TABLE IF NOT EXISTS trip_notes (
      id TEXT PRIMARY KEY,
      trip_id TEXT NOT NULL REFERENCES trip_proposals(id) ON DELETE CASCADE,
      partner_key TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      thread_id TEXT NOT NULL,
      role TEXT NOT NULL,
      partner_key TEXT,
      content TEXT NOT NULL,
      mood TEXT,
      interaction_id TEXT,
      activity_pills_json TEXT NOT NULL DEFAULT '[]',
      quick_replies_json TEXT NOT NULL DEFAULT '[]',
      citations_json TEXT NOT NULL DEFAULT '[]',
      trip_context_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS research_jobs (
      id TEXT PRIMARY KEY,
      interaction_id TEXT,
      plan_interaction_id TEXT,
      status TEXT NOT NULL DEFAULT 'planning',
      prompt TEXT NOT NULL,
      plan_text TEXT,
      thinking_summary TEXT,
      raw_report TEXT,
      created_trip_ids_json TEXT NOT NULL DEFAULT '[]',
      error_message TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS trip_pins_trip_id_idx ON trip_pins(trip_id);
    CREATE INDEX IF NOT EXISTS vetted_stays_trip_id_idx ON vetted_stays(trip_id);
    CREATE INDEX IF NOT EXISTS trip_notes_trip_id_idx ON trip_notes(trip_id);
    CREATE INDEX IF NOT EXISTS chat_messages_thread_id_idx ON chat_messages(thread_id);
  `);

  const now = new Date().toISOString();

  sqlite
    .prepare(
      `INSERT OR IGNORE INTO bureau_settings (id, partner_a_name, partner_b_name, sound_enabled, active_chat_thread_id, updated_at)
       VALUES (1, 'Alex', 'Sam', 0, 'main-counter', ?)`
    )
    .run(now);

  sqlite
    .prepare(
      `INSERT OR IGNORE INTO family_dossier (
        id, travelers_json, departure_city, departure_country, preferred_transport_json,
        max_drive_hours_per_day, allow_overnight_stopover, target_window,
        duration_days_min, duration_days_max, budget_tier,
        stay_styles_json, must_haves_json, dealbreakers_json, vibes_json,
        past_trips_json, extra_notes, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      JSON.stringify(DEFAULT_DOSSIER.travelers),
      DEFAULT_DOSSIER.departureCity,
      DEFAULT_DOSSIER.departureCountry,
      JSON.stringify(DEFAULT_DOSSIER.preferredTransport),
      DEFAULT_DOSSIER.maxDriveHoursPerDay,
      DEFAULT_DOSSIER.allowOvernightStopover ? 1 : 0,
      DEFAULT_DOSSIER.targetWindow,
      DEFAULT_DOSSIER.durationDaysMin,
      DEFAULT_DOSSIER.durationDaysMax,
      DEFAULT_DOSSIER.budgetTier,
      JSON.stringify(DEFAULT_DOSSIER.stayStyles),
      JSON.stringify(DEFAULT_DOSSIER.mustHaves),
      JSON.stringify(DEFAULT_DOSSIER.dealbreakers),
      JSON.stringify(DEFAULT_DOSSIER.vibes),
      JSON.stringify(DEFAULT_DOSSIER.pastTrips),
      DEFAULT_DOSSIER.extraNotes,
      now
    );
}
