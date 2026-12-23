import { GoogleGenAI } from "@google/genai";
import { getServerEnv } from "@/lib/env";

export class MissingApiKeyError extends Error {
  constructor() {
    super(
      "GEMINI_API_KEY is not configured. Copy .env.example to .env.local and add your Google AI Studio API key to chat with Pip or run Deep Research."
    );
    this.name = "MissingApiKeyError";
  }
}

let cachedClient: GoogleGenAI | null = null;
let cachedKey = "";

export function getGeminiClient(): GoogleGenAI {
  const { geminiApiKey } = getServerEnv();
  if (!geminiApiKey) {
    throw new MissingApiKeyError();
  }
  if (!cachedClient || cachedKey !== geminiApiKey) {
    cachedClient = new GoogleGenAI({ apiKey: geminiApiKey });
    cachedKey = geminiApiKey;
  }
  return cachedClient;
}
