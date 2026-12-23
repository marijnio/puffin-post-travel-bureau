import { z } from "zod";

export const PartnerKeySchema = z.enum(["partner_a", "partner_b"]);
export type PartnerKey = z.infer<typeof PartnerKeySchema>;

export const StampValueSchema = z.enum(["loved_it", "shortlist", "pass"]);
export type StampValue = z.infer<typeof StampValueSchema>;

export const PipMoodSchema = z.enum([
  "welcoming",
  "thinking",
  "scouting",
  "excited",
  "stamp_approved",
  "vetting",
  "rainy_day",
  "celebrating",
]);
export type PipMood = z.infer<typeof PipMoodSchema>;

export const BudgetTierSchema = z.enum(["value", "mid_range", "splurge"]);
export type BudgetTier = z.infer<typeof BudgetTierSchema>;

export const PinCategorySchema = z.enum([
  "stay_base",
  "kid_activity",
  "water_nature",
  "rainy_day",
]);
export type PinCategory = z.infer<typeof PinCategorySchema>;

export const TravelerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(60),
  role: z.enum(["adult", "child"]),
  age: z.number().int().min(0).max(120),
});
export type Traveler = z.infer<typeof TravelerSchema>;

export const PastTripSchema = z.object({
  id: z.string().min(1),
  destination: z.string().min(1).max(100),
  country: z.string().min(1).max(80),
  year: z.number().int().min(1980).max(2035),
  loved: z.string().max(400).default(""),
  avoidNextTime: z.string().max(400).default(""),
});
export type PastTrip = z.infer<typeof PastTripSchema>;

export const FamilyDossierSchema = z.object({
  travelers: z.array(TravelerSchema).min(1),
  departureCity: z.string().min(1).max(100),
  departureCountry: z.string().min(1).max(80),
  preferredTransport: z.array(z.enum(["car", "train", "flight"])).min(1),
  maxDriveHoursPerDay: z.number().min(1).max(16),
  allowOvernightStopover: z.boolean(),
  targetWindow: z.string().min(1).max(100),
  durationDaysMin: z.number().int().min(2).max(45),
  durationDaysMax: z.number().int().min(2).max(45),
  budgetTier: BudgetTierSchema,
  stayStyles: z.array(z.string().min(1).max(80)),
  mustHaves: z.array(z.string().min(1).max(100)),
  dealbreakers: z.array(z.string().min(1).max(100)),
  vibes: z.array(z.string().min(1).max(80)),
  pastTrips: z.array(PastTripSchema),
  extraNotes: z.string().max(1000).default(""),
});
export type FamilyDossier = z.infer<typeof FamilyDossierSchema>;

export const FamilyDossierPatchSchema = z.object({
  travelers: z.array(TravelerSchema).min(1).optional(),
  departureCity: z.string().min(1).max(100).optional(),
  departureCountry: z.string().min(1).max(80).optional(),
  preferredTransport: z.array(z.enum(["car", "train", "flight"])).min(1).optional(),
  maxDriveHoursPerDay: z.number().min(1).max(16).optional(),
  allowOvernightStopover: z.boolean().optional(),
  targetWindow: z.string().min(1).max(100).optional(),
  durationDaysMin: z.number().int().min(2).max(45).optional(),
  durationDaysMax: z.number().int().min(2).max(45).optional(),
  budgetTier: BudgetTierSchema.optional(),
  stayStyles: z.array(z.string().min(1).max(80)).optional(),
  mustHaves: z.array(z.string().min(1).max(100)).optional(),
  dealbreakers: z.array(z.string().min(1).max(100)).optional(),
  vibes: z.array(z.string().min(1).max(80)).optional(),
  pastTrips: z.array(PastTripSchema).optional(),
  extraNotes: z.string().max(1000).optional(),
});
export type FamilyDossierPatch = z.infer<typeof FamilyDossierPatchSchema>;

export const CitationSchema = z.object({
  title: z.string().min(1).max(200),
  url: z.string().url(),
  sourceType: z.enum(["web", "maps"]).default("web"),
});
export type Citation = z.infer<typeof CitationSchema>;

export const BaseVillageSchema = z.object({
  name: z.string().min(1).max(100),
  character: z.string().max(300).default(""),
  whyForFamily: z.string().max(400).default(""),
  searchQuery: z.string().max(120).optional(),
});
export type BaseVillage = z.infer<typeof BaseVillageSchema>;

export const StayOptionSchema = z.object({
  name: z.string().min(1).max(140),
  kind: z.string().min(1).max(80),
  location: z.string().min(1).max(120),
  budgetTier: BudgetTierSchema.default("mid_range"),
  highlights: z.array(z.string().max(180)).default([]),
  note: z.string().max(400).default(""),
  url: z.string().url().optional(),
});
export type StayOption = z.infer<typeof StayOptionSchema>;

export const ItineraryDaySchema = z.object({
  day: z.number().int().min(1).max(21),
  title: z.string().min(1).max(140),
  morning: z.string().min(1).max(500),
  afternoon: z.string().min(1).max(500),
  dining: z.string().max(300).default(""),
  toddlerTip: z.string().max(300).default(""),
});
export type ItineraryDay = z.infer<typeof ItineraryDaySchema>;

export const RainyDayBackupSchema = z.object({
  title: z.string().min(1).max(140),
  location: z.string().max(120).default(""),
  description: z.string().min(1).max(400),
  ageNote: z.string().max(200).default(""),
});
export type RainyDayBackup = z.infer<typeof RainyDayBackupSchema>;

export const TripPinInputSchema = z.object({
  name: z.string().min(1).max(140),
  category: PinCategorySchema,
  description: z.string().max(400).default(""),
  address: z.string().max(240).optional(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  googleMapsUri: z.string().url().optional(),
  placeSearchQuery: z.string().max(180).optional(),
});
export type TripPinInput = z.infer<typeof TripPinInputSchema>;

export const TripProposalInputSchema = z.object({
  code: z.string().min(2).max(12).optional(),
  title: z.string().min(2).max(140),
  region: z.string().min(2).max(120),
  country: z.string().min(2).max(80),
  tagline: z.string().min(2).max(240),
  kidFitSummary: z.string().min(10).max(1200),
  kidFitScore: z.number().int().min(1).max(5).default(4),
  budgetTier: BudgetTierSchema.default("mid_range"),
  stayStyleSummary: z.string().min(2).max(160),
  driveTimeHours: z.number().min(0.5).max(36),
  driveDistanceKm: z.number().int().min(20).max(4000).optional(),
  driveSummary: z.string().max(400).default(""),
  midwayStopoverTown: z.string().max(120).optional(),
  midwayStopoverNotes: z.string().max(400).optional(),
  summerWeatherNotes: z.string().max(500).default(""),
  crowdNotes: z.string().max(500).default(""),
  centerLat: z.number().min(-90).max(90),
  centerLng: z.number().min(-180).max(180),
  baseVillages: z.array(BaseVillageSchema).default([]),
  stayOptions: z.array(StayOptionSchema).default([]),
  itinerary: z.array(ItineraryDaySchema).default([]),
  rainyDayBackups: z.array(RainyDayBackupSchema).default([]),
  pins: z.array(TripPinInputSchema).default([]),
  citations: z.array(CitationSchema).default([]),
});
export type TripProposalInput = z.infer<typeof TripProposalInputSchema>;

export const DeepResearchSynthesisSchema = z.object({
  summary: z.string().min(1).max(600).default(""),
  trips: z.array(TripProposalInputSchema).min(1).max(3),
});
export type DeepResearchSynthesis = z.infer<typeof DeepResearchSynthesisSchema>;

export const VettedStayInputSchema = z.object({
  tripId: z.string().min(1),
  title: z.string().min(2).max(180),
  sourceUrl: z.string().url().optional(),
  provider: z.string().min(1).max(80).default("Listing"),
  locationName: z.string().max(120).default(""),
  verdict: z.enum(["great_fit", "good_with_caveats", "skip"]).default("good_with_caveats"),
  summary: z.string().min(5).max(1000),
  pros: z.array(z.string().max(260)).default([]),
  toddlerSafetyNotes: z.array(z.string().max(260)).default([]),
  hostQuestions: z.array(z.string().max(260)).default([]),
  dossierConflicts: z.array(z.string().max(260)).default([]),
});
export type VettedStayInput = z.infer<typeof VettedStayInputSchema>;

export const ActivityPillSchema = z.object({
  tool: z.string(),
  label: z.string(),
  detail: z.string().optional(),
  status: z.enum(["ok", "warn", "error"]).default("ok"),
});
export type ActivityPill = z.infer<typeof ActivityPillSchema>;

export const ClerkMetaSchema = z.object({
  mood: PipMoodSchema.optional(),
  quickReplies: z.array(z.string().min(1).max(80)).max(5).optional(),
});
export type ClerkMeta = z.infer<typeof ClerkMetaSchema>;

export interface RefreshHints {
  dossierUpdated: boolean;
  tripCreatedIds: string[];
  tripUpdatedIds: string[];
  stayVettedTripIds: string[];
}

export interface BureauSettingsDTO {
  partnerAName: string;
  partnerBName: string;
  soundEnabled: boolean;
  activeChatThreadId: string;
}

export interface TripPinDTO {
  id: string;
  tripId: string;
  name: string;
  category: PinCategory;
  description: string;
  address: string | null;
  lat: number;
  lng: number;
  googlePlaceId: string | null;
  rating: number | null;
  userRatingCount: number | null;
  googleMapsUri: string | null;
  enrichmentStatus: "seeded" | "enriched" | "unverified";
  sortOrder: number;
}

export interface VettedStayDTO {
  id: string;
  tripId: string;
  title: string;
  sourceUrl: string | null;
  provider: string;
  locationName: string;
  verdict: "great_fit" | "good_with_caveats" | "skip";
  summary: string;
  pros: string[];
  toddlerSafetyNotes: string[];
  hostQuestions: string[];
  dossierConflicts: string[];
  addedBy: PartnerKey | "pip";
  createdAt: string;
}

export interface TripStampDTO {
  partnerKey: PartnerKey;
  stamp: StampValue;
  updatedAt: string;
}

export interface TripNoteDTO {
  id: string;
  tripId: string;
  partnerKey: PartnerKey;
  content: string;
  createdAt: string;
}

export interface TripProposalDTO {
  id: string;
  code: string;
  title: string;
  region: string;
  country: string;
  tagline: string;
  kidFitSummary: string;
  kidFitScore: number;
  budgetTier: BudgetTier;
  stayStyleSummary: string;
  driveTimeHours: number;
  driveDistanceKm: number | null;
  driveSummary: string;
  midwayStopoverTown: string | null;
  midwayStopoverNotes: string | null;
  summerWeatherNotes: string;
  crowdNotes: string;
  centerLat: number;
  centerLng: number;
  baseVillages: BaseVillage[];
  stayOptions: StayOption[];
  itinerary: ItineraryDay[];
  rainyDayBackups: RainyDayBackup[];
  citations: Citation[];
  sourceType: "seed" | "clerk_chat" | "deep_research";
  researchJobId: string | null;
  createdAt: string;
  updatedAt: string;
  pins: TripPinDTO[];
  vettedStays: VettedStayDTO[];
  stamps: TripStampDTO[];
  notes: TripNoteDTO[];
}

export interface ChatMessageDTO {
  id: string;
  threadId: string;
  role: "user" | "assistant";
  partnerKey: PartnerKey | null;
  content: string;
  mood: PipMood | null;
  interactionId: string | null;
  activityPills: ActivityPill[];
  quickReplies: string[];
  citations: Citation[];
  tripContextId: string | null;
  createdAt: string;
}

export type ResearchJobStatus =
  | "planning"
  | "awaiting_approval"
  | "in_progress"
  | "synthesizing"
  | "completed"
  | "failed";

export interface ResearchJobDTO {
  id: string;
  interactionId: string | null;
  planInteractionId: string | null;
  status: ResearchJobStatus;
  prompt: string;
  planText: string | null;
  thinkingSummary: string | null;
  rawReport: string | null;
  createdTripIds: string[];
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BureauStateDTO {
  settings: BureauSettingsDTO;
  dossier: FamilyDossier;
  trips: TripProposalDTO[];
  chatMessages: ChatMessageDTO[];
  researchJobs: ResearchJobDTO[];
  capabilities: {
    hasGeminiKey: boolean;
    hasPlacesKey: boolean;
    hasBrowserMapsKey: boolean;
    clerkModel: string;
    deepResearchAgent: string;
  };
}

export const BUDGET_LABELS: Record<BudgetTier, string> = {
  value: "€ Friendly",
  mid_range: "€€ Mid-Range",
  splurge: "€€€ Treat",
};

export const STAMP_LABELS: Record<StampValue, string> = {
  loved_it: "LOVED IT",
  shortlist: "SHORTLIST",
  pass: "PASS",
};

export const PIN_CATEGORY_META: Record<
  PinCategory,
  { label: string; color: string; short: string }
> = {
  stay_base: { label: "Stay Base", color: "#1F7A7A", short: "STAY" },
  kid_activity: { label: "Kid Activity", color: "#E46A4B", short: "PLAY" },
  water_nature: { label: "Water & Nature", color: "#528B6B", short: "SWIM" },
  rainy_day: { label: "Rainy-Day Backup", color: "#D49B2E", short: "RAIN" },
};
