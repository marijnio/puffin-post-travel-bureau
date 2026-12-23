import type { GoogleGenAIInteraction } from "@google/genai";
import {
  appendChatMessage,
  getFamilyDossier,
  getLatestInteractionId,
  getTripById,
  listChatMessages,
  listTrips,
} from "@/db/queries";
import { getServerEnv } from "@/lib/env";
import { getGeminiClient } from "@/lib/gemini/client";
import { buildClerkSystemInstruction } from "@/lib/gemini/prompts";
import { BUREAU_FUNCTION_TOOLS, executeLocalTool } from "@/lib/gemini/tools";
import {
  ClerkMetaSchema,
  type ActivityPill,
  type ChatMessageDTO,
  type Citation,
  type PartnerKey,
  type PipMood,
  type RefreshHints,
} from "@/lib/schemas";

const MAX_TOOL_HOPS = 6;
const META_REGEX = /<!--\s*PIP_META\s*(\{[\s\S]*?\})\s*-->/i;

function hasGeographicIntent(text: string): boolean {
  return /\b(map|maps|where|near|nearby|drive|driving|route|stopover|beach|lake|mountain|castle|park|village|town|city|region|france|italy|spain|germany|austria|czech|czechia|switzerland|belgium|denmark|holland|netherlands|europe|distance|hours|directions|restaurant|playground|museum|aquarium|zoo|located|location)\b/i.test(
    text
  );
}

function extractTextAndCitations(interaction: GoogleGenAIInteraction): {
  text: string;
  citations: Citation[];
  builtInPills: ActivityPill[];
} {
  const textParts: string[] = [];
  const citations: Citation[] = [];
  const seenUrls = new Set<string>();
  const builtInPills: ActivityPill[] = [];

  const addCitation = (title: string | undefined, url: string | undefined, sourceType: "web" | "maps") => {
    if (!url || seenUrls.has(url)) return;
    try {
      new URL(url);
    } catch {
      return;
    }
    seenUrls.add(url);
    citations.push({
      title: (title || url).slice(0, 180),
      url,
      sourceType,
    });
  };

  let usedSearch = false;
  let usedMaps = false;
  let usedUrlContext = false;

  for (const step of interaction.steps ?? []) {
    if (step.type === "google_search_call" || step.type === "google_search_result") {
      usedSearch = true;
    } else if (step.type === "google_maps_call" || step.type === "google_maps_result") {
      usedMaps = true;
      if (step.type === "google_maps_result") {
        for (const res of step.result ?? []) {
          for (const place of res.places ?? []) {
            addCitation(place.name || "Google Maps Place", place.url, "maps");
          }
        }
      }
    } else if (step.type === "url_context_call" || step.type === "url_context_result") {
      usedUrlContext = true;
      if (step.type === "url_context_result") {
        for (const item of step.result ?? []) {
          if (item.url && item.status !== "unsafe") {
            addCitation(`Read URL: ${item.url}`, item.url, "web");
          }
        }
      }
    } else if (step.type === "model_output") {
      for (const block of step.content ?? []) {
        if (block.type === "text") {
          if (block.text) textParts.push(block.text);
          for (const ann of block.annotations ?? []) {
            if (ann.type === "url_citation") {
              addCitation(ann.title, ann.url, "web");
            } else if (ann.type === "place_citation") {
              addCitation(ann.name || "Google Maps Place", ann.url, "maps");
            }
          }
        }
      }
    }
  }

  if (usedSearch) {
    builtInPills.push({
      tool: "google_search",
      label: "Searched Google",
      status: "ok",
    });
  }
  if (usedMaps) {
    builtInPills.push({
      tool: "google_maps",
      label: "Searched Google Maps",
      status: "ok",
    });
  }
  if (usedUrlContext) {
    builtInPills.push({
      tool: "url_context",
      label: "Read Listing URL",
      status: "ok",
    });
  }

  return {
    text: textParts.join("\n").trim(),
    citations,
    builtInPills,
  };
}

function parsePipMeta(
  rawText: string,
  hints: RefreshHints,
  usedUrlContext = false
): { cleanText: string; mood: PipMood; quickReplies: string[] } {
  let cleanText = rawText;
  let mood: PipMood | undefined;
  let quickReplies: string[] = [];

  const match = rawText.match(META_REGEX);
  if (match && match[1]) {
    cleanText = rawText.replace(META_REGEX, "").trim();
    try {
      const parsed = ClerkMetaSchema.safeParse(JSON.parse(match[1]));
      if (parsed.success) {
        mood = parsed.data.mood;
        quickReplies = parsed.data.quickReplies ?? [];
      }
    } catch {
      // Ignore malformed metadata footer safely
    }
  }

  if (!mood) {
    if (
      hints.dossierUpdated ||
      hints.tripCreatedIds.length > 0 ||
      hints.stayVettedTripIds.length > 0
    ) {
      mood = "stamp_approved";
    } else if (usedUrlContext) {
      mood = "vetting";
    } else if (/\brainy|indoor|umbrella|wet weather\b/i.test(cleanText)) {
      mood = "rainy_day";
    } else if (cleanText.length > 450) {
      mood = "excited";
    } else {
      mood = "welcoming";
    }
  }

  if (quickReplies.length === 0) {
    quickReplies = [
      "Save this as a Trip Brochure",
      "Check rainy-day backups nearby",
      "Compare against our Family Passport",
    ];
  }

  return { cleanText, mood, quickReplies: quickReplies.slice(0, 4) };
}

function isExpiredInteractionError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /previous_interaction_id|interaction.*not found|expired|404/i.test(msg);
}

function buildCompactHistoryRecap(threadId: string): string {
  const recent = listChatMessages(threadId).slice(-7, -1);
  if (recent.length === 0) return "";
  const lines = recent.map(
    (m) => `${m.role === "user" ? "Family" : "Pip"}: ${m.content.slice(0, 260).replace(/\n/g, " ")}`
  );
  return `RECENT BUREAU CONVERSATION RECAP:\n${lines.join("\n")}\n\nLATEST MESSAGE:\n`;
}

export interface ClerkTurnResult {
  userMessage: ChatMessageDTO;
  assistantMessage: ChatMessageDTO;
  refreshHints: RefreshHints;
}

export async function runCounterClerkTurn(params: {
  message: string;
  partnerKey: PartnerKey;
  threadId: string;
  tripContextId?: string | null;
}): Promise<ClerkTurnResult> {
  const client = getGeminiClient();
  const { clerkModel } = getServerEnv();
  const dossier = getFamilyDossier();
  const trips = listTrips();
  const tripContext = params.tripContextId ? getTripById(params.tripContextId) : null;

  const previousIdBeforeTurn = getLatestInteractionId(params.threadId);
  const userMessage = appendChatMessage({
    threadId: params.threadId,
    role: "user",
    partnerKey: params.partnerKey,
    content: params.message,
    tripContextId: params.tripContextId ?? null,
  });

  const systemInstruction = buildClerkSystemInstruction(dossier, trips, tripContext);
  const includeMaps =
    hasGeographicIntent(params.message) ||
    Boolean(tripContext) ||
    /https?:\/\//i.test(params.message);

  // Built-in + custom SQLite tools combined in one Interactions API call.
  const tools = [
    { type: "google_search" as const },
    { type: "url_context" as const },
    ...(includeMaps ? [{ type: "google_maps" as const, enable_widget: false }] : []),
    ...BUREAU_FUNCTION_TOOLS,
  ];

  const hints: RefreshHints = {
    dossierUpdated: false,
    tripCreatedIds: [],
    tripUpdatedIds: [],
    stayVettedTripIds: [],
  };
  const allPills: ActivityPill[] = [];
  const allCitations: Citation[] = [];
  const seenCitationUrls = new Set<string>();

  const mergeCitations = (items: Citation[]) => {
    for (const c of items) {
      if (!seenCitationUrls.has(c.url)) {
        seenCitationUrls.add(c.url);
        allCitations.push(c);
      }
    }
  };

  let currentPrevId: string | undefined = previousIdBeforeTurn ?? undefined;
  let nextInput: unknown = params.message;
  let lastInteraction: GoogleGenAIInteraction | null = null;
  let finalText = "";

  // Helper calling interactions.create with one automatic recovery if maps+tools
  // or an expired previous_interaction_id causes a 4xx error.
  const invokeModel = async (
    input: unknown,
    prevId: string | undefined,
    activeTools: typeof tools
  ): Promise<GoogleGenAIInteraction> => {
    try {
      return await client.interactions.create({
        model: clerkModel,
        input: input as never,
        system_instruction: systemInstruction,
        tools: activeTools as never,
        ...(prevId ? { previous_interaction_id: prevId } : {}),
      });
    } catch (err) {
      if (prevId && isExpiredInteractionError(err)) {
        const recap = buildCompactHistoryRecap(params.threadId);
        return await client.interactions.create({
          model: clerkModel,
          input: (typeof input === "string" ? `${recap}${input}` : input) as never,
          system_instruction: systemInstruction,
          tools: activeTools as never,
        });
      }
      throw err;
    }
  };

  let activeTools = tools;

  for (let hop = 0; hop < MAX_TOOL_HOPS; hop++) {
    let interaction: GoogleGenAIInteraction;
    try {
      interaction = await invokeModel(nextInput, currentPrevId, activeTools);
    } catch (err) {
      // If a model/API tier rejects google_maps mixed with custom functions, retry cleanly without google_maps.
      const msg = err instanceof Error ? err.message : String(err);
      if (
        hop === 0 &&
        includeMaps &&
        /google_maps|maps.*tool|cannot be combined|unsupported.*tool/i.test(msg)
      ) {
        activeTools = [
          { type: "google_search" as const },
          { type: "url_context" as const },
          ...BUREAU_FUNCTION_TOOLS,
        ];
        interaction = await invokeModel(nextInput, currentPrevId, activeTools);
      } else {
        throw err;
      }
    }

    lastInteraction = interaction;
    currentPrevId = interaction.id;

    const extracted = extractTextAndCitations(interaction);
    mergeCitations(extracted.citations);
    for (const pill of extracted.builtInPills) {
      if (!allPills.some((p) => p.tool === pill.tool)) {
        allPills.push(pill);
      }
    }

    const functionCalls = (interaction.steps ?? []).filter(
      (s): s is Extract<typeof s, { type: "function_call" }> =>
        s.type === "function_call"
    );

    if (functionCalls.length === 0) {
      finalText = extracted.text;
      break;
    }

    // Execute every requested local SQLite tool and return matching function_result steps.
    const resultSteps = [];
    for (const call of functionCalls) {
      const outcome = await executeLocalTool(
        call.name,
        call.arguments ?? {},
        params.partnerKey
      );
      allPills.push(outcome.activityPill);
      if (outcome.hints.dossierUpdated) hints.dossierUpdated = true;
      if (outcome.hints.tripCreatedIds) {
        hints.tripCreatedIds.push(...outcome.hints.tripCreatedIds);
      }
      if (outcome.hints.tripUpdatedIds) {
        hints.tripUpdatedIds.push(...outcome.hints.tripUpdatedIds);
      }
      if (outcome.hints.stayVettedTripIds) {
        hints.stayVettedTripIds.push(...outcome.hints.stayVettedTripIds);
      }

      resultSteps.push({
        type: "function_result" as const,
        call_id: call.id,
        name: call.name,
        result: outcome.result,
        ...(outcome.isError ? { is_error: true } : {}),
      });
    }

    nextInput = resultSteps;
    if (extracted.text) {
      finalText = extracted.text;
    }
  }

  if (!finalText) {
    finalText =
      "I've updated your Bureau Archive! *Gives the ledger a brisk puffin tap.* Let me know what you'd like to explore next.";
  }

  const usedUrlContext = allPills.some((p) => p.tool === "url_context");
  const meta = parsePipMeta(finalText, hints, usedUrlContext);

  const assistantMessage = appendChatMessage({
    threadId: params.threadId,
    role: "assistant",
    content: meta.cleanText,
    mood: meta.mood,
    interactionId: lastInteraction?.id ?? null,
    activityPills: allPills,
    quickReplies: meta.quickReplies,
    citations: allCitations,
    tripContextId: params.tripContextId ?? null,
  });

  return {
    userMessage,
    assistantMessage,
    refreshHints: hints,
  };
}

/**
 * Focused Tier 1 clerk flow for "Drop a Listing on the Counter" inside a trip brochure.
 * Uses `url_context` + `google_search` + `save_vetted_stay` against the Family Dossier.
 */
export async function runListingVetting(params: {
  tripId: string;
  listingUrl?: string;
  notes?: string;
  partnerKey: PartnerKey;
}): Promise<{
  summary: string;
  activityPills: ActivityPill[];
  citations: Citation[];
  savedStayId: string | null;
}> {
  const client = getGeminiClient();
  const { clerkModel } = getServerEnv();
  const dossier = getFamilyDossier();
  const trip = getTripById(params.tripId);
  if (!trip) {
    throw new Error("Trip not found");
  }

  const systemInstruction = `You are Pip the Puffin vetting a specific family vacation listing for trip "${trip.title}" (${trip.region}, ${trip.country}, tripId="${trip.id}").
Read any provided URL using \`url_context\` (and cross-check with \`google_search\` if helpful).
Evaluate strictly against the Family Passport (must-haves, dealbreakers, kids' ages, fenced pool/garden safety, drive/location).
Never fabricate live prices or availability.
MUST call \`save_vetted_stay\` with tripId="${trip.id}" to record your structured verdict, pros, toddlerSafetyNotes, hostQuestions, and dossierConflicts.
Then reply concisely with your friendly clerk summary.`.trim();

  const prompt = [
    params.listingUrl ? `Listing URL to read & vet: ${params.listingUrl}` : "",
    params.notes ? `Listing description / notes pasted by the family:\n${params.notes}` : "",
    `Family Passport highlights: Travelers=${dossier.travelers.map((t) => `${t.name}(${t.age})`).join(", ")}; Must-haves=${dossier.mustHaves.join(", ")}; Dealbreakers=${dossier.dealbreakers.join(", ")}; Budget=${dossier.budgetTier}.`,
  ]
    .filter(Boolean)
    .join("\n\n");

  const tools = [
    { type: "url_context" as const },
    { type: "google_search" as const },
    BUREAU_FUNCTION_TOOLS.find((t) => t.name === "save_vetted_stay")!,
  ];

  let nextInput: unknown = prompt;
  let prevId: string | undefined;
  let summary = "";
  const activityPills: ActivityPill[] = [];
  const citations: Citation[] = [];
  let savedStayId: string | null = null;

  for (let hop = 0; hop < 4; hop++) {
    const interaction = await client.interactions.create({
      model: clerkModel,
      input: nextInput as never,
      system_instruction: systemInstruction,
      tools: tools as never,
      ...(prevId ? { previous_interaction_id: prevId } : {}),
    });

    prevId = interaction.id;
    const extracted = extractTextAndCitations(interaction);
    citations.push(...extracted.citations);
    for (const pill of extracted.builtInPills) {
      if (!activityPills.some((p) => p.tool === pill.tool)) {
        activityPills.push(pill);
      }
    }

    const calls = (interaction.steps ?? []).filter(
      (s): s is Extract<typeof s, { type: "function_call" }> =>
        s.type === "function_call"
    );

    if (calls.length === 0) {
      summary = extracted.text;
      break;
    }

    const results = [];
    for (const call of calls) {
      const argsWithTrip: Record<string, unknown> = {
        ...(call.arguments ?? {}),
        tripId: trip.id,
      };
      if (params.listingUrl && !argsWithTrip.sourceUrl) {
        argsWithTrip.sourceUrl = params.listingUrl;
      }
      const outcome = await executeLocalTool(
        call.name,
        argsWithTrip,
        params.partnerKey
      );
      activityPills.push(outcome.activityPill);
      try {
        const parsed = JSON.parse(outcome.result) as { stayId?: string };
        if (parsed.stayId) savedStayId = parsed.stayId;
      } catch {
        // ignore
      }
      results.push({
        type: "function_result" as const,
        call_id: call.id,
        name: call.name,
        result: outcome.result,
        ...(outcome.isError ? { is_error: true } : {}),
      });
    }

    nextInput = results;
    if (extracted.text) summary = extracted.text;
  }

  return {
    summary:
      summary ||
      "I checked that listing and tucked my safety notes onto your brochure.",
    activityPills,
    citations,
    savedStayId,
  };
}
