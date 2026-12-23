import type { GoogleGenAIInteraction } from "@google/genai";
import { eq } from "drizzle-orm";
import { getDb, getSqlite } from "@/db";
import { researchJobs } from "@/db/schema";
import {
  createTripProposal,
  generateId,
  getFamilyDossier,
  getResearchJobById,
  listTrips,
} from "@/db/queries";
import { getServerEnv } from "@/lib/env";
import { getGeminiClient } from "@/lib/gemini/client";
import {
  buildBrochureSynthesisPrompt,
  buildDeepResearchPrompt,
} from "@/lib/gemini/prompts";
import { enrichTripPins } from "@/lib/google-places";
import {
  DeepResearchSynthesisSchema,
  type ResearchJobDTO,
} from "@/lib/schemas";

const SYNTHESIS_JSON_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    trips: {
      type: "array",
      minItems: 1,
      maxItems: 3,
      items: {
        type: "object",
        properties: {
          code: { type: "string" },
          title: { type: "string" },
          region: { type: "string" },
          country: { type: "string" },
          tagline: { type: "string" },
          kidFitSummary: { type: "string" },
          kidFitScore: { type: "integer" },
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
                budgetTier: {
                  type: "string",
                  enum: ["value", "mid_range", "splurge"],
                },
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
  },
  required: ["trips"],
};

function extractInteractionOutput(interaction: GoogleGenAIInteraction): {
  text: string;
  thinkingSummary: string;
  citationUrls: Array<{ title: string; url: string; sourceType: "web" | "maps" }>;
} {
  const texts: string[] = [];
  const thoughts: string[] = [];
  const citations: Array<{ title: string; url: string; sourceType: "web" | "maps" }> = [];
  const seen = new Set<string>();

  for (const step of interaction.steps ?? []) {
    if (step.type === "thought") {
      for (const s of step.summary ?? []) {
        if (s.type === "text" && s.text) {
          thoughts.push(s.text);
        }
      }
    } else if (step.type === "model_output") {
      for (const block of step.content ?? []) {
        if (block.type === "text") {
          if (block.text) texts.push(block.text);
          for (const ann of block.annotations ?? []) {
            if (ann.type === "url_citation" && ann.url && !seen.has(ann.url)) {
              seen.add(ann.url);
              citations.push({
                title: (ann.title || ann.url).slice(0, 180),
                url: ann.url,
                sourceType: "web",
              });
            } else if (ann.type === "place_citation" && ann.url && !seen.has(ann.url)) {
              seen.add(ann.url);
              citations.push({
                title: (ann.name || "Google Maps Place").slice(0, 180),
                url: ann.url,
                sourceType: "maps",
              });
            }
          }
        }
      }
    }
  }

  return {
    text: texts.join("\n").trim(),
    thinkingSummary: thoughts.slice(-4).join("\n\n").trim(),
    citationUrls: citations,
  };
}

/**
 * Step 1 of Tier 2: Ask Deep Research agent to produce a collaborative scouting plan
 * (or refine an existing plan via `previous_interaction_id`).
 */
export async function createOrRefineResearchPlan(params: {
  prompt: string;
  jobId?: string;
  tweakFeedback?: string;
}): Promise<ResearchJobDTO> {
  const client = getGeminiClient();
  const { deepResearchAgent } = getServerEnv();
  const dossier = getFamilyDossier();
  const existingTitles = listTrips().map((t) => `${t.title} (${t.country})`);
  const db = getDb();
  const now = new Date().toISOString();

  if (params.jobId && params.tweakFeedback) {
    const existing = getResearchJobById(params.jobId);
    if (!existing || !existing.planInteractionId) {
      throw new Error("Research job plan not found for refinement.");
    }

    const interaction = await client.interactions.create({
      agent: deepResearchAgent as never,
      input: `Please adjust the research plan with this feedback from the family:\n${params.tweakFeedback}\n\nReturn the updated plan clearly.`,
      background: true,
      previous_interaction_id: existing.planInteractionId,
      agent_config: {
        type: "deep-research",
        thinking_summaries: "auto",
        collaborative_planning: true,
      },
    });

    db.update(researchJobs)
      .set({
        interactionId: interaction.id,
        planInteractionId: interaction.id,
        status: "planning",
        thinkingSummary: "Refining scouting plan with your tweaks…",
        errorMessage: null,
        updatedAt: now,
      })
      .where(eq(researchJobs.id, existing.id))
      .run();

    return getResearchJobById(existing.id)!;
  }

  const jobId = generateId("res");
  const fullPrompt = buildDeepResearchPrompt(params.prompt, dossier, existingTitles);

  const interaction = await client.interactions.create({
    agent: deepResearchAgent as never,
    input: fullPrompt,
    background: true,
    agent_config: {
      type: "deep-research",
      thinking_summaries: "auto",
      collaborative_planning: true,
    },
  });

  db.insert(researchJobs)
    .values({
      id: jobId,
      interactionId: interaction.id,
      planInteractionId: interaction.id,
      status: "planning",
      prompt: params.prompt.trim(),
      planText: null,
      thinkingSummary: "Drafting a family-tailored scouting plan in the Back Office…",
      rawReport: null,
      createdTripIdsJson: "[]",
      errorMessage: null,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  return getResearchJobById(jobId)!;
}

/**
 * Step 2 of Tier 2: Approve the collaborative plan and kick off background execution.
 */
export async function approveAndStartResearch(jobId: string): Promise<ResearchJobDTO> {
  const client = getGeminiClient();
  const { deepResearchAgent } = getServerEnv();
  const job = getResearchJobById(jobId);
  if (!job) {
    throw new Error("Research mission not found.");
  }
  if (!job.planInteractionId) {
    throw new Error("No research plan is ready to approve yet.");
  }

  const interaction = await client.interactions.create({
    agent: deepResearchAgent as never,
    input:
      "Plan approved! Please proceed with full scouting and produce a detailed, cited report with real family-friendly parks, base villages, shallow swimming/nature spots, rainy-day backups, and summer heat/crowd notes.",
    background: true,
    previous_interaction_id: job.planInteractionId,
    agent_config: {
      type: "deep-research",
      thinking_summaries: "auto",
      collaborative_planning: false,
    },
  });

  getDb()
    .update(researchJobs)
    .set({
      interactionId: interaction.id,
      status: "in_progress",
      thinkingSummary: "Pip put on his spectacles and headed into the Back Office archives…",
      errorMessage: null,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(researchJobs.id, job.id))
    .run();

  return getResearchJobById(job.id)!;
}

function stripJsonFences(text: string): string {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

async function synthesizeBrochuresFromReport(
  jobId: string,
  previousInteractionId: string,
  fallbackCitations: Array<{ title: string; url: string; sourceType: "web" | "maps" }>
): Promise<string[]> {
  const client = getGeminiClient();
  const { clerkModel } = getServerEnv();
  const dossier = getFamilyDossier();
  const prompt = buildBrochureSynthesisPrompt(dossier, 3);

  let parsedJson: unknown = null;
  let lastRaw = "";

  for (let attempt = 0; attempt < 2; attempt++) {
    const input =
      attempt === 0
        ? prompt
        : `The previous JSON did not match the schema. Please return ONLY valid JSON with key "trips" (array of 1 to 3 objects) adhering strictly to the schema. Previous output snippet: ${lastRaw.slice(0, 600)}`;

    const res = await client.interactions.create({
      model: clerkModel,
      input,
      previous_interaction_id: previousInteractionId,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: SYNTHESIS_JSON_SCHEMA,
      },
    });

    const out = extractInteractionOutput(res);
    lastRaw = stripJsonFences(out.text);

    try {
      const candidate = JSON.parse(lastRaw);
      const validated = DeepResearchSynthesisSchema.safeParse(candidate);
      if (validated.success) {
        parsedJson = validated.data;
        break;
      }
    } catch {
      // retry once
    }
  }

  const validated = DeepResearchSynthesisSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new Error(
      `Could not synthesize structured brochures from research report (${validated.error.issues[0]?.message || "invalid JSON"}).`
    );
  }

  const createdIds: string[] = [];
  for (const tripInput of validated.data.trips) {
    const mergedCitations = [...(tripInput.citations ?? [])];
    const seen = new Set(mergedCitations.map((c) => c.url));
    for (const c of fallbackCitations.slice(0, 8)) {
      if (!seen.has(c.url)) {
        seen.add(c.url);
        mergedCitations.push(c);
      }
    }

    const created = createTripProposal(
      { ...tripInput, citations: mergedCitations },
      {
        sourceType: "deep_research",
        researchJobId: jobId,
        pinStatus: "unverified",
      }
    );
    await enrichTripPins(created.id, `${created.region}, ${created.country}`);
    createdIds.push(created.id);
  }

  return createdIds;
}

/**
 * Step 3 of Tier 2: Poll an active research job. Handles transitioning
 * `planning -> awaiting_approval` and `in_progress -> synthesizing -> completed`
 * atomically so concurrent frontend polls never create duplicate brochures.
 */
export async function pollResearchJob(jobId: string): Promise<ResearchJobDTO> {
  const job = getResearchJobById(jobId);
  if (!job) {
    throw new Error("Research mission not found.");
  }

  if (
    job.status === "awaiting_approval" ||
    job.status === "completed" ||
    job.status === "failed" ||
    job.status === "synthesizing"
  ) {
    return job;
  }

  if (!job.interactionId) {
    return job;
  }

  const client = getGeminiClient();
  const db = getDb();
  const interaction = await client.interactions.get(job.interactionId);
  const out = extractInteractionOutput(interaction);
  const now = new Date().toISOString();

  if (
    interaction.status === "failed" ||
    interaction.status === "cancelled" ||
    interaction.status === "budget_exceeded"
  ) {
    const errDetail =
      interaction.errors?.[0]?.message ||
      `Deep Research ended with status: ${interaction.status}`;
    db.update(researchJobs)
      .set({
        status: "failed",
        errorMessage: errDetail,
        updatedAt: now,
      })
      .where(eq(researchJobs.id, job.id))
      .run();
    return getResearchJobById(job.id)!;
  }

  if (interaction.status !== "completed") {
    if (out.thinkingSummary) {
      db.update(researchJobs)
        .set({
          thinkingSummary: out.thinkingSummary,
          updatedAt: now,
        })
        .where(eq(researchJobs.id, job.id))
        .run();
    }
    return getResearchJobById(job.id)!;
  }

  // Completed planning step -> awaiting user approval
  if (job.status === "planning") {
    db.update(researchJobs)
      .set({
        status: "awaiting_approval",
        planText: out.text || "Research plan ready — click Approve to send Pip scouting.",
        thinkingSummary: out.thinkingSummary || job.thinkingSummary,
        updatedAt: now,
      })
      .where(eq(researchJobs.id, job.id))
      .run();
    return getResearchJobById(job.id)!;
  }

  // Completed full research -> atomic transition to synthesizing
  const claim = getSqlite()
    .prepare(
      `UPDATE research_jobs
       SET status = 'synthesizing', raw_report = ?, thinking_summary = 'Turning field notes into stamped Trip Brochures…', updated_at = ?
       WHERE id = ? AND status = 'in_progress'`
    )
    .run(out.text, now, job.id);

  if (claim.changes === 0) {
    // Another concurrent poll already claimed synthesis.
    return getResearchJobById(job.id)!;
  }

  try {
    const createdTripIds = await synthesizeBrochuresFromReport(
      job.id,
      job.interactionId,
      out.citationUrls
    );
    db.update(researchJobs)
      .set({
        status: "completed",
        createdTripIdsJson: JSON.stringify(createdTripIds),
        thinkingSummary: `Finished! Stamped ${createdTripIds.length} fresh trip brochure(s) onto your board.`,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(researchJobs.id, job.id))
      .run();
  } catch (err) {
    db.update(researchJobs)
      .set({
        status: "failed",
        errorMessage:
          err instanceof Error ? err.message : "Failed to synthesize brochures",
        updatedAt: new Date().toISOString(),
      })
      .where(eq(researchJobs.id, job.id))
      .run();
  }

  return getResearchJobById(job.id)!;
}
