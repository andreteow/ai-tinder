import "server-only";
import { RECENT_MESSAGE_WINDOW, SUMMARY_EVERY_N_USER_MESSAGES } from "./config";
import type { ModelProvider } from "./model";
import type { Store } from "./storage";
import type { Character, Fact, FactOp } from "./types";

interface PairArgs {
  store: Store;
  model: ModelProvider;
  character: Character;
  userId: string;
  userFirstName: string;
  timeZone?: string;
}

/** Applies add/update/delete operations. Returns the facts that were added or changed. */
export async function applyFactOps(store: Store, userId: string, characterId: string, ops: FactOp[]): Promise<Fact[]> {
  const touched: Fact[] = [];
  for (const op of ops) {
    if (op.op === "add") touched.push(await store.addFact(userId, characterId, op.category, op.text));
    else if (op.op === "update") await store.updateFact(userId, characterId, op.id, op.text, op.category);
    else if (op.op === "delete") await store.deleteFact(userId, characterId, op.id);
    else await store.removeForgotten(userId, characterId, op.id);
  }
  if (ops.some((o) => o.op === "update")) {
    const ids = new Set(ops.flatMap((o) => (o.op === "update" ? [o.id] : [])));
    const all = await store.listFacts(userId, characterId);
    touched.push(...all.filter((f) => ids.has(f.id)));
  }
  return touched;
}

/** Runs after each user message: extract facts, and every few turns refresh the summary. */
export async function updateMemoryAfterUserMessage(
  args: PairArgs & { userMessage: string; previousCharacterMessage?: string },
): Promise<Fact[]> {
  const { store, model, character, userId } = args;
  const [existing, forgotten] = await Promise.all([
    store.listFacts(userId, character.id),
    store.listForgotten(userId, character.id),
  ]);
  const ops = await model.extractFacts({
    character,
    userFirstName: args.userFirstName,
    existing,
    forgotten,
    userMessage: args.userMessage,
    previousCharacterMessage: args.previousCharacterMessage,
    now: new Date(),
    timeZone: args.timeZone,
  });
  const touched = await applyFactOps(store, userId, character.id, ops);

  const count = await store.countUserMessages(userId, character.id);
  if (count % SUMMARY_EVERY_N_USER_MESSAGES === 0) await refreshSummary(args);
  return touched;
}

/** Rewrites the summary. Everything she asked him to forget is always kept out of it. */
export async function refreshSummary(args: PairArgs): Promise<void> {
  const { store, model, character, userId } = args;
  const [previousSummary, facts, recent, forgotten] = await Promise.all([
    store.getSummary(userId, character.id),
    store.listFacts(userId, character.id),
    store.listMessages(userId, character.id, RECENT_MESSAGE_WINDOW),
    store.listForgotten(userId, character.id),
  ]);
  const summary = await model.summarize({
    character,
    userFirstName: args.userFirstName,
    previousSummary,
    facts,
    recent,
    now: new Date(),
    timeZone: args.timeZone,
    forget: forgotten.map((f) => f.text),
  });
  await store.setSummary(userId, character.id, summary);
}
