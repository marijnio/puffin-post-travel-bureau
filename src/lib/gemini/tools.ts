import { z } from "zod";
import {
  addVettedStay,
  createTripProposal,
  getFamilyDossier,
  getTripById,
  listTrips,
  updateFamilyDossier,
} from "@/db/queries";
import { enrichTripPins } from "@/lib/google-places";
import {
  FamilyDossierPatchSchema,
  TripProposalInputSchema,
  VettedStayInputSchema,
  type ActivityPill,
  type RefreshHints,
} from "@/lib/schemas";

/**
 * Custom local SQLite tool declarations using the exact `@google/genai` v3.12+
 * Interactions API `FunctionT` shape (`type: "function"`).
 */
export const BUREAU_FUNCTION_TOOLS = [
  {
    type: "function" as const,
    name: "get_bureau_state",
    description:
      "Reads the family's complete current Family Passport (dossier) and concise summaries of all saved trip brochures on the board.",
    parameters: {
      type: "object",
      properties: {},
    },
  },
  {
    type: "function" as const,
    name: "update_family_dossier",
    description:
      "Applies partial structured updates to the family's persistent Family Passport (travelers/ages, departure city, max drive hours, overnight stopover willingness, target window, duration, budget tier, stay styles, must-haves, dealbreakers, vibes, past trips, or notes). Array fields you pass replace that specific list — so include existing entries you want to keep.",
    parameters: {
      type: "object",
      properties: {
        departureCity: { type: "string" },
        departureCountry: { type: "string" },
        preferredTransport: {
          type: "array",
          items: { type: "string", enum: ["car", "train", "flight"] },
        },
        maxDriveHoursPerDay: { type: "number" },
        allowOvernightStopover: { type: "boolean" },
        targetWindow: { type: "string" },
        durationDaysMin: { type: "integer" },
        durationDaysMax: { type: "integer" },
        budgetTier: {
          type: "string",
          enum: ["value", "mid_range", "splurge"],
        },
        stayStyles: { type: "array", items: { type: "string" } },
        mustHaves: { type: "array", items: { type: "string" } },
        dealbreakers: { type: "array", items: { type: "string" } },
        vibes: { type: "array", items: { type: "string" } },
        extraNotes: { type: "string" },
        travelers: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string" },
              name: { type: "string" },
              role: { type: "string", enum: ["adult", "child"] },
              age: { type: "integer" },
            },
            required: ["id", "name", "role", "age"],
          },
        },
        pastTrips: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string" },
              destination: { type: "string" },
              country: { type: "string" },
              year: { type: "integer" },
              loved: { type: "string" },
              avoidNextTime: { type: "string" },
            },
            required: ["id", "destination", "country", "year"],
          },
        },
      },
    },
  },
  {
    type: "function" as const,
    name: "save_trip_proposal",
    description:
      "Saves a newly researched or refined Trip Proposal Brochure into the local SQLite database and enriches its map pins with Google Places. Use whenever the user asks to save a trip or add a destination brochure to the board.",
    parameters: {
      type: "object",
      properties: {
        code: { type: "string", description: "Short code like SFR-03 or AUT-04" },
        title: { type: "string" },
        region: { type: "string" },
        country: { type: "string" },
        tagline: { type: "string" },
        kidFitSummary: { type: "string" },
        kidFitScore: { type: "integer", description: "1 to 5" },
        budgetTier: { type: "string", enum: ["value", "mid_range", "splurge"] },
        stayStyleSummary: { type: "string" },
        driveTimeHours: { type: "number" },
        driveDistanceKm: { type: "integer" },
        driveSummary: { type: "string" },
        midwayStopoverTown: { type: "string" },
        midwayStopoverNotes: { type: "string" },
        summerWeatherNotes: { type: "string" },
        crowdNotes: { type: "string" },
        centerLat: { type: "number" },
        centerLng: { type: "number" },
        baseVillages: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              character: { type: "string" },
              whyForFamily: { type: "string" },
              searchQuery: { type: "string" },
            },
            required: ["name"],
          },
        },
        stayOptions: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              kind: { type: "string" },
              location: { type: "string" },
              budgetTier: { type: "string", enum: ["value", "mid_range", "splurge"] },
              highlights: { type: "array", items: { type: "string" } },
              note: { type: "string" },
            },
            required: ["name", "kind", "location"],
          },
        },
        itinerary: {
          type: "array",
          items: {
            type: "object",
            properties: {
              day: { type: "integer" },
              title: { type: "string" },
              morning: { type: "string" },
              afternoon: { type: "string" },
              dining: { type: "string" },
              toddlerTip: { type: "string" },
            },
            required: ["day", "title", "morning", "afternoon"],
          },
        },
        rainyDayBackups: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              location: { type: "string" },
              description: { type: "string" },
              ageNote: { type: "string" },
            },
            required: ["title", "description"],
          },
        },
        pins: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              category: {
                type: "string",
                enum: ["stay_base", "kid_activity", "water_nature", "rainy_day"],
              },
              description: { type: "string" },
              address: { type: "string" },
              lat: { type: "number" },
              lng: { type: "number" },
            },
            required: ["name", "category", "lat", "lng"],
          },
        },
        citations: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              url: { type: "string" },
              sourceType: { type: "string", enum: ["web", "maps"] },
            },
            required: ["title", "url"],
          },
        },
      },
      required: [
        "title",
        "region",
        "country",
        "tagline",
        "kidFitSummary",
        "stayStyleSummary",
        "driveTimeHours",
        "centerLat",
        "centerLng",
      ],
    },
  },
  {
    type: "function" as const,
    name: "save_vetted_stay",
    description:
      "Attaches a vetted vacation home, Airbnb, Landal park, or cottage (with verdict, pros, toddler safety notes, host questions, and any dossier conflicts) to an existing saved trip proposal.",
    parameters: {
      type: "object",
      properties: {
        tripId: { type: "string" },
        title: { type: "string" },
        sourceUrl: { type: "string" },
        provider: { type: "string" },
        locationName: { type: "string" },
        verdict: {
          type: "string",
          enum: ["great_fit", "good_with_caveats", "skip"],
        },
        summary: { type: "string" },
        pros: { type: "array", items: { type: "string" } },
        toddlerSafetyNotes: { type: "array", items: { type: "string" } },
        hostQuestions: { type: "array", items: { type: "string" } },
        dossierConflicts: { type: "array", items: { type: "string" } },
      },
      required: ["tripId", "title", "verdict", "summary"],
    },
  },
];

export interface ToolExecutionOutcome {
  result: string;
  isError?: boolean;
  activityPill: ActivityPill;
  hints: Partial<RefreshHints>;
}

const EmptySchema = z.object({});

function formatZodIssues(err: z.ZodError): string {
  return err.issues.map((i) => `${i.path.join(".") || "root"}: ${i.message}`).join("; ");
}

export async function executeLocalTool(
  name: string,
  rawArgs: Record<string, unknown>,
  addedBy: "partner_a" | "partner_b" | "pip" = "pip"
): Promise<ToolExecutionOutcome> {
  try {
    if (name === "get_bureau_state") {
      EmptySchema.safeParse(rawArgs);
      const dossier = getFamilyDossier();
      const trips = listTrips().map((t) => ({
        id: t.id,
        code: t.code,
        title: t.title,
        region: t.region,
        country: t.country,
        driveTimeHours: t.driveTimeHours,
        budgetTier: t.budgetTier,
        kidFitScore: t.kidFitScore,
        stamps: t.stamps.map((s) => `${s.partnerKey}:${s.stamp}`),
        pinCount: t.pins.length,
        vettedStayCount: t.vettedStays.length,
      }));
      return {
        result: JSON.stringify({ dossier, trips }),
        activityPill: {
          tool: "get_bureau_state",
          label: "Checked Bureau Archive",
          detail: `${trips.length} trip(s) & Family Passport`,
          status: "ok",
        },
        hints: {},
      };
    }

    if (name === "update_family_dossier") {
      const parsed = FamilyDossierPatchSchema.safeParse(rawArgs);
      if (!parsed.success) {
        return {
          result: JSON.stringify({ error: `Invalid dossier update: ${formatZodIssues(parsed.error)}` }),
          isError: true,
          activityPill: {
            tool: "update_family_dossier",
            label: "Dossier Update Failed",
            detail: "Validation error",
            status: "error",
          },
          hints: {},
        };
      }
      const updated = updateFamilyDossier(parsed.data);
      const fields = Object.keys(parsed.data).join(", ");
      return {
        result: JSON.stringify({ ok: true, updatedFields: Object.keys(parsed.data), dossier: updated }),
        activityPill: {
          tool: "update_family_dossier",
          label: "Updated Family Dossier",
          detail: fields || "Preferences refreshed",
          status: "ok",
        },
        hints: { dossierUpdated: true },
      };
    }

    if (name === "save_trip_proposal") {
      const parsed = TripProposalInputSchema.safeParse(rawArgs);
      if (!parsed.success) {
        return {
          result: JSON.stringify({ error: `Invalid trip proposal: ${formatZodIssues(parsed.error)}` }),
          isError: true,
          activityPill: {
            tool: "save_trip_proposal",
            label: "Trip Save Failed",
            detail: formatZodIssues(parsed.error).slice(0, 80),
            status: "error",
          },
          hints: {},
        };
      }

      const created = createTripProposal(parsed.data, {
        sourceType: "clerk_chat",
        pinStatus: "unverified",
      });

      const enrichedCount = await enrichTripPins(
        created.id,
        `${created.region}, ${created.country}`
      );

      return {
        result: JSON.stringify({
          ok: true,
          tripId: created.id,
          code: created.code,
          title: created.title,
          pinsEnriched: enrichedCount,
        }),
        activityPill: {
          tool: "save_trip_proposal",
          label: `Saved Brochure: ${created.code}`,
          detail:
            enrichedCount > 0
              ? `${created.title} · ${enrichedCount} pins verified`
              : created.title,
          status: "ok",
        },
        hints: { tripCreatedIds: [created.id] },
      };
    }

    if (name === "save_vetted_stay") {
      const parsed = VettedStayInputSchema.safeParse(rawArgs);
      if (!parsed.success) {
        return {
          result: JSON.stringify({ error: `Invalid vetted stay: ${formatZodIssues(parsed.error)}` }),
          isError: true,
          activityPill: {
            tool: "save_vetted_stay",
            label: "Stay Save Failed",
            detail: "Validation error",
            status: "error",
          },
          hints: {},
        };
      }
      const trip = getTripById(parsed.data.tripId);
      if (!trip) {
        return {
          result: JSON.stringify({ error: `Trip id "${parsed.data.tripId}" not found.` }),
          isError: true,
          activityPill: {
            tool: "save_vetted_stay",
            label: "Stay Save Failed",
            detail: "Trip not found",
            status: "error",
          },
          hints: {},
        };
      }
      const saved = addVettedStay(parsed.data, addedBy);
      return {
        result: JSON.stringify({ ok: true, stayId: saved.id, tripCode: trip.code }),
        activityPill: {
          tool: "save_vetted_stay",
          label: `Vetted Stay → ${trip.code}`,
          detail: `${saved.title} (${saved.verdict.replace(/_/g, " ")})`,
          status: "ok",
        },
        hints: { stayVettedTripIds: [trip.id], tripUpdatedIds: [trip.id] },
      };
    }

    return {
      result: JSON.stringify({ error: `Unknown tool: ${name}` }),
      isError: true,
      activityPill: {
        tool: name,
        label: `Unknown Tool: ${name}`,
        status: "error",
      },
      hints: {},
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected tool error";
    return {
      result: JSON.stringify({ error: message }),
      isError: true,
      activityPill: {
        tool: name,
        label: `${name} Error`,
        detail: message.slice(0, 80),
        status: "error",
      },
      hints: {},
    };
  }
}
