import { google } from "@ai-sdk/google";

export const model = google(
  process.env.GOOGLE_MODEL || "gemini-3.5-flash-lite"
);