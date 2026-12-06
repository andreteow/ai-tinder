import "server-only";
import { RECENT_MESSAGE_WINDOW, returnAfterMinutes } from "./config";
import type { ModelProvider } from "./model";
import type { ReplyMode } from "./prompt";
import type { Store } from "./storage";
import type { Character, Fact, Message } from "./types";

/** Should he open with a "welcome back" callback right now? */
export function needsReturnOpener(last: Message | null, now = new Date()): boolean {
  if (!last) return false;
  if (last.sender === "character" && last.kind === "return") return false; // don't double-text
  return now.getTime() - new Date(last.createdAt).getTime() >= returnAfterMinutes() * 60_000;
}

// Prevent duplicate openers when the chat is opened twice at once.
const g = globalThis as unknown as { __inflight?: Set<string> };
const inflight = (g.__inflight ??= new Set());

export function claimOpener(userId: string, characterId: string): (() => void) | null {
  const key = `${userId}::${characterId}`;
  if (inflight.has(key)) return null;
  inflight.add(key);
  return () => inflight.delete(key);
}

/**
 * Builds the full context (bible + facts + summary + last ~30 messages + time) and
 * streams his reply as plain text, saving it when complete.
 */
export function streamCharacterMessage(opts: {
  store: Store;
  model: ModelProvider;
  character: Character;
  userId: string;
  userFirstName: string;
  mode: ReplyMode;
  timeZone?: string;
  previousMessageAt?: string | null;
  safetyFlag?: boolean;
  newFacts?: Fact[];
  onDone?: () => void;
}): ReadableStream<Uint8Array> {
  const { store, model, character, userId } = opts;
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let full = "";
      try {
        const [facts, summary, recent, forgotten] = await Promise.all([
          store.listFacts(userId, character.id),
          store.getSummary(userId, character.id),
          store.listMessages(userId, character.id, RECENT_MESSAGE_WINDOW),
          store.listForgotten(userId, character.id),
        ]);
        for await (const piece of model.streamReply({
          character,
          userFirstName: opts.userFirstName,
          facts,
          summary,
          recent,
          forgotten,
          now: new Date(),
          timeZone: opts.timeZone,
          previousMessageAt: opts.previousMessageAt ?? null,
          mode: opts.mode,
          safetyFlag: opts.safetyFlag,
          newFacts: opts.newFacts,
        })) {
          full += piece;
          controller.enqueue(encoder.encode(piece));
        }
        const content = full.trim();
        if (content) {
          await store.addMessage({
            userId,
            characterId: character.id,
            sender: "character",
            content,
            kind: opts.mode === "reply" ? "chat" : opts.mode,
          });
        }
      } catch (err) {
        console.error("[chat] reply failed:", err);
        if (!full) controller.enqueue(encoder.encode("Sorry, my phone just died for a second. Say that again?"));
      } finally {
        opts.onDone?.();
        controller.close();
      }
    },
  });
}
