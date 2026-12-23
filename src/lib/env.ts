import path from "node:path";

export function getServerEnv() {
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const clerkModel = process.env.GEMINI_CLERK_MODEL?.trim() || "gemini-helium";
  const deepResearchAgent =
    process.env.GEMINI_DEEP_RESEARCH_AGENT?.trim() || "deep-research-preview-04-2026";
  const googleMapsServerApiKey = process.env.GOOGLE_MAPS_SERVER_API_KEY?.trim() || "";
  const browserMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() || "";
  const databasePath =
    process.env.DATABASE_PATH?.trim() || path.join(process.cwd(), "data", "bureau.db");

  return {
    geminiApiKey,
    clerkModel,
    deepResearchAgent,
    googleMapsServerApiKey,
    browserMapsApiKey,
    databasePath,
  };
}

export interface PublicCapabilities {
  hasGeminiKey: boolean;
  hasPlacesKey: boolean;
  hasBrowserMapsKey: boolean;
  clerkModel: string;
  deepResearchAgent: string;
}

/**
 * Safe to pass to client components — exposes only boolean key availability flags
 * and configured model IDs, never raw API secrets.
 */
export function getPublicCapabilities(): PublicCapabilities {
  const env = getServerEnv();
  return {
    hasGeminiKey: env.geminiApiKey.length > 0,
    hasPlacesKey: env.googleMapsServerApiKey.length > 0,
    hasBrowserMapsKey: env.browserMapsApiKey.length > 0,
    clerkModel: env.clerkModel,
    deepResearchAgent: env.deepResearchAgent,
  };
}
