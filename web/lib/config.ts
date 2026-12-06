// Single place for model ids and tunables. Swap models here.
export const MODELS = {
  /** Writes his replies. */
  reply: "gemini-4-hydrogen",
  /** Background fact extraction. */
  extraction: "gemini-4-hydrogen",
  /** Rolling relationship summary. */
  summary: "gemini-4-hydrogen",
} as const;

/** How many recent messages go into every reply prompt. */
export const RECENT_MESSAGE_WINDOW = 30;

/** Rewrite the rolling relationship summary after this many user messages. */
export const SUMMARY_EVERY_N_USER_MESSAGES = 4;

/** Minutes away before he opens with a return callback. */
export function returnAfterMinutes(): number {
  const raw = Number(process.env.RETURN_AFTER_MINUTES);
  return Number.isFinite(raw) && raw > 0 ? raw : 180;
}

/** Real model calls only when GEMINI_API_KEY is set; otherwise demo (mock) mode. */
export function hasGemini(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

export function hasSupabase(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
