import type { ReplyContext } from "../prompt";
import type { Character, Fact, FactOp, Forgotten, Message } from "../types";

export interface ExtractInput {
  character: Character;
  userFirstName: string;
  existing: Fact[];
  /** Facts she deleted. Not to be re-added unless her new message states them again. */
  forgotten: Forgotten[];
  userMessage: string;
  /** His message she was answering, for context. */
  previousCharacterMessage?: string;
  now: Date;
  timeZone?: string;
}

export interface SummaryInput {
  character: Character;
  userFirstName: string;
  previousSummary: string;
  facts: Fact[];
  recent: Message[];
  now: Date;
  timeZone?: string;
  /** Facts she deleted (all still in force); the summary must never mention them. */
  forget?: string[];
}

/** One interface, two implementations: Gemini (real) and mock (demo mode). */
export interface ModelProvider {
  readonly mode: "gemini" | "mock";
  streamReply(ctx: ReplyContext & { newFacts?: Fact[] }): AsyncIterable<string>;
  extractFacts(input: ExtractInput): Promise<FactOp[]>;
  summarize(input: SummaryInput): Promise<string>;
}
