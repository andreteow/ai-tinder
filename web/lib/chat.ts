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
 * His first text after the match: one of his three pre-written openers, so it shows at once
 * instead of waiting on a model call. Her first name goes after the greeting where one exists.
 */
export function pickOpener(character: Character, firstName: string): string | null {
  const list = character.opening_messages.filter((m) => m.trim());
  if (!list.length) return null;
  return personaliseOpener(list[Math.floor(Math.random() * list.length)], firstName);
}

const GREETING = /(^|[.!?]\s+)(hi|hey|hello|good (?:morning|afternoon|evening)|g'day|kia ora)(?=[\s.!,]|$)(?!\s+(?:there|you)\b)/i;

export function personaliseOpener(text: string, firstName: string): string {
  const name = firstName.trim();
  // Only a plain single first name; "you" is the fallback when none was given.
  if (!/^[\p{L}][\p{L}'-]{0,24}$/u.test(name) || name.toLowerCase() === "you") return text;
  const m = GREETING.exec(text);
  if (!m) return text;
  const end = m.index + m[0].length;
  const word = m[2];
  const shout = word.length > 1 && word === word.toUpperCase();
  const shown = shout ? name.toUpperCase() : name;
  const formal = /^(hello|good|g'day|kia)/i.test(word) && text[end] !== ",";
  return `${text.slice(0, end)}${formal ? "," : ""} ${shown}${text.slice(end)}`;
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
  /** Her message being saved. Awaited alongside the other reads instead of before them. */
  userMessage?: Promise<Message>;
  onDone?: () => void;
}): ReadableStream<Uint8Array> {
  const { store, model, character, userId } = opts;
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let full = "";
      let open = true;
      const emit = (piece: string) => {
        full += piece;
        // If she closed the chat mid-reply, keep going so the full reply is still saved.
        if (open) {
          try {
            controller.enqueue(encoder.encode(piece));
          } catch {
            open = false;
          }
        }
      };
      try {
        const canned = opts.mode === "opener" ? pickOpener(character, opts.userFirstName) : null;
        if (canned) emit(canned);
        else {
          const [facts, summary, stored, forgotten, mine] = await Promise.all([
            store.listFacts(userId, character.id),
            store.getSummary(userId, character.id),
            store.listMessages(userId, character.id, RECENT_MESSAGE_WINDOW),
            store.listForgotten(userId, character.id),
            opts.userMessage,
          ]);
          // Her message may or may not have landed before the read: keep it exactly once, last.
          const recent = mine ? [...stored.filter((m) => m.id !== mine.id), mine].slice(-RECENT_MESSAGE_WINDOW) : stored;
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
          }))
            emit(piece);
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
        if (!full) emit("Sorry, my phone just died for a second. Say that again?");
      } finally {
        opts.onDone?.();
        try {
          controller.close();
        } catch {
          // Already cancelled by the browser.
        }
      }
    },
  });
}
