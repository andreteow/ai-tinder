import "server-only";
import { hasGemini } from "../config";
import { GeminiProvider } from "./gemini";
import { MockProvider } from "./mock";
import type { ModelProvider } from "./types";

let provider: ModelProvider | null = null;

/** Gemini when GEMINI_API_KEY is set, otherwise the canned demo-mode provider. */
export function getModel(): ModelProvider {
  if (!provider) provider = hasGemini() ? new GeminiProvider() : new MockProvider();
  return provider;
}

export type { ModelProvider } from "./types";
