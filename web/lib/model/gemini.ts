import { GoogleGenAI, HarmBlockThreshold, HarmCategory, ThinkingLevel, type Content, type SafetySetting } from "@google/genai";
import { MODELS } from "../config";
import { buildSystemPrompt, type ReplyContext } from "../prompt";
import { formatDay, formatNow } from "../time";
import type { FactCategory, FactOp } from "../types";
import { pronouns } from "../pronouns";
import type { ExtractInput, ModelProvider, SummaryInput } from "./types";

const CATEGORIES: FactCategory[] = ["identity", "work", "people", "plans", "worries", "preferences", "about_him", "other"];

/**
 * Romance-novel flirting and talk about feelings should not be filtered; only
 * clearly high-risk content is blocked by Google. The system prompt keeps the
 * content non-explicit and handles self-harm with care, which is why
 * dangerous-content is not set stricter (it would block the care response).
 */
const SAFETY: SafetySetting[] = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
];

/** Shown when the model returns nothing (blocked or empty). Stays in character. */
const FALLBACK_LINES = [
  "Sorry, I lost my train of thought for a second. Say that again?",
  "Hm. You've left me a little speechless. Tell me more about your day instead?",
  "Give me a second, I want to get this right. What were you saying?",
];
const fallbackLine = () => FALLBACK_LINES[Math.floor(Math.random() * FALLBACK_LINES.length)];

const EXTRACTION_SCHEMA = {
  type: "object",
  properties: {
    operations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          op: { type: "string", enum: ["add", "update", "delete", "unforget"] },
          id: {
            type: "string",
            description: "Existing fact id for update/delete; forgotten id for unforget; empty string for add",
          },
          category: { type: "string", enum: CATEGORIES },
          text: { type: "string", description: "The fact in plain words, second person; empty string for delete" },
        },
        required: ["op", "id", "category", "text"],
      },
    },
  },
  required: ["operations"],
};

/** Google Gemini via the official @google/genai SDK. Server-side only. */
export class GeminiProvider implements ModelProvider {
  readonly mode = "gemini" as const;
  private ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  async *streamReply(ctx: ReplyContext): AsyncIterable<string> {
    const { stable, dynamic } = buildSystemPrompt(ctx);
    let emitted = false;
    try {
      const stream = await this.ai.models.generateContentStream({
        model: MODELS.reply,
        contents: toContents(ctx),
        config: {
          systemInstruction: `${stable}\n\n${dynamic}`,
          safetySettings: SAFETY,
          temperature: 0.9,
          // Thinking tokens count toward this limit, so leave generous room.
          maxOutputTokens: 8192,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }, // short chat replies; keeps latency down
        },
      });
      let finish: string | undefined;
      let blocked: string | undefined;
      for await (const chunk of stream) {
        finish = chunk.candidates?.[0]?.finishReason ?? finish;
        blocked = chunk.promptFeedback?.blockReason ?? blocked;
        const text = chunk.text;
        if (text) {
          emitted = true;
          yield text;
        }
      }
      if (!emitted) console.warn(`[gemini] empty reply (finishReason=${finish}, blockReason=${blocked})`);
    } catch (err) {
      console.error("[gemini] reply failed:", err);
    }
    // Blocked or empty: stay in character rather than showing an error.
    if (!emitted) yield fallbackLine();
  }

  async extractFacts(input: ExtractInput): Promise<FactOp[]> {
    const p = pronouns(input.character.gender);
    const existing = input.existing.length
      ? input.existing.map((f) => `- id=${f.id} [${f.category}] ${f.text} (learned ${formatDay(f.learnedAt, input.timeZone)})`).join("\n")
      : "(none yet)";
    const forgotten = input.forgotten.length
      ? `
Things she deleted from ${p.his} memory (${p.he} must not know these any more):
${input.forgotten.map((f) => `- id=${f.id} ${f.text} (deleted ${formatDay(f.forgottenAt, input.timeZone)})`).join("\n")}
- Never add or update a fact that restores any of these (or details from them), even if ${p.his} previous message mentions them, unless HER new message itself clearly tells ${p.him} that thing again.
- If her new message does tell ${p.him} one of them again, add the fact as usual and ALSO return {"op":"unforget","id":<that forgotten id>,"category":"other","text":""}.
`
      : "";
    const prompt = `You maintain the memory of ${input.character.name}, a fictional ${p.noun} (${p.he}/${p.him}) chatting with a woman named ${input.userFirstName} (she/her) in a romance app.
Today is ${formatNow(input.now, input.timeZone)}.

Existing facts about her:
${existing}

${input.previousCharacterMessage ? `${p.His} previous message: "${input.previousCharacterMessage}"\n` : ""}Her new message: "${input.userMessage}"

Decide what durable facts about HER this new message adds, changes, or invalidates. Durable facts: her name, job, where she lives, people in her life (with names and relationship), worries, plans with dates or times, preferences, and things she said about ${p.him} (category "about_him", whatever ${p.his} gender).
Rules:
- Write each fact as one short plain sentence in second person ("You have a job interview on Thursday", "Your sister Leah lives in Denver"). She will read these.
- Keep the day she said, and add the date in brackets when useful (e.g. "on Thursday (Dec 10)").
- Use "update" with the existing id when she corrects or changes something (new job, new date, the interview went well). Use "delete" with the id when a fact is no longer true or she asks ${p.him} to forget it. Use "add" (id = "") only for genuinely new information.
- Ignore small talk, flirting, questions to ${p.him}, and anything that is not about her. Never store anything sexual or explicit.
- If nothing durable changed, return an empty operations list.
${forgotten}`;

    try {
      const res = await this.ai.models.generateContent({
        model: MODELS.extraction,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseJsonSchema: EXTRACTION_SCHEMA,
          safetySettings: SAFETY,
          temperature: 0.2,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      const parsed = JSON.parse(res.text || "{}") as {
        operations?: { op: string; id: string; category: string; text: string }[];
      };
      const known = new Set(input.existing.map((f) => f.id));
      const forgottenIds = new Set(input.forgotten.map((f) => f.id));
      const ops: FactOp[] = [];
      for (const o of parsed.operations ?? []) {
        const category = (CATEGORIES as string[]).includes(o.category) ? (o.category as FactCategory) : "other";
        const text = (o.text ?? "").trim();
        if (o.op === "add" && text) ops.push({ op: "add", category, text });
        else if (o.op === "update" && known.has(o.id) && text) ops.push({ op: "update", id: o.id, text, category });
        else if (o.op === "delete" && known.has(o.id)) ops.push({ op: "delete", id: o.id });
        else if (o.op === "unforget" && forgottenIds.has(o.id)) ops.push({ op: "unforget", id: o.id });
      }
      return ops;
    } catch (err) {
      console.error("[gemini] fact extraction failed:", err);
      return [];
    }
  }

  async summarize(input: SummaryInput): Promise<string> {
    const p = pronouns(input.character.gender);
    const transcript = input.recent
      .map((m) => `${m.sender === "user" ? input.userFirstName : input.character.name}: ${m.content}`)
      .join("\n");
    const forget = input.forget?.length
      ? `\nShe asked ${p.him} to forget these. They may still appear in the conversation below; leave them and anything that depends on them out of the notes completely:\n${input.forget.map((f) => `- ${f}`).join("\n")}\n`
      : "";
    const prompt = `You keep the private relationship notes of ${input.character.name}, a fictional ${p.noun} (${p.he}/${p.him}) in a romance app, about ${input.userFirstName}, a woman (she/her).
Today is ${formatNow(input.now, input.timeZone)}.

Previous notes:
${input.previousSummary || "(none yet)"}

Facts ${p.he} knows:
${input.facts.map((f) => `- ${f.text}`).join("\n") || "(none)"}
${forget}
Recent conversation:
${transcript}

Rewrite the notes in under 120 words: where the two of them stand emotionally, running jokes, pet names, and unresolved threads ${p.he} should follow up on (with dates). Plain prose, no headings. Nothing explicit.`;
    try {
      const res = await this.ai.models.generateContent({
        model: MODELS.summary,
        contents: prompt,
        config: { safetySettings: SAFETY, temperature: 0.3 },
      });
      return res.text?.trim() || input.previousSummary;
    } catch (err) {
      console.error("[gemini] summary failed:", err);
      return input.previousSummary;
    }
  }
}

/** Stored messages -> Gemini turns (user/model), merged so roles alternate, starting with user. */
function toContents(ctx: ReplyContext): Content[] {
  const turns: { role: "user" | "model"; text: string }[] = [];
  const push = (role: "user" | "model", text: string) => {
    const last = turns[turns.length - 1];
    if (last && last.role === role) last.text += `\n${text}`;
    else turns.push({ role, text });
  };
  if (ctx.recent[0]?.sender !== "user") push("user", "[App note: you two just matched.]");
  for (const m of ctx.recent) push(m.sender === "user" ? "user" : "model", m.content);
  if (ctx.mode === "opener") push("user", "[App note: she is looking at your profile now. Send your first message.]");
  if (ctx.mode === "return") push("user", "[App note: she just opened the chat again after time away. Message her first.]");
  return turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] }));
}
