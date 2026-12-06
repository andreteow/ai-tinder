import { NextResponse } from "next/server";
import { bad, readJson, requirePair } from "@/lib/api";
import { claimOpener, needsReturnOpener, pickOpener } from "@/lib/chat";
import { toPublic } from "@/lib/characters";

/**
 * Loads the chat and says whether he should text first. His very first text is one of his
 * pre-written openers, saved here so it arrives with the chat (`fresh` = its id) with no model
 * call; a return callback still needs the model, so that is left `pending` for the reply route.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await readJson(req);
  const pair = await requirePair(body.userId, id);
  if ("error" in pair) return pair.error;
  const { store, user, character } = pair;
  const [match, messages] = await Promise.all([store.getMatch(user.id, character.id), store.listMessages(user.id, character.id)]);
  if (!match) return bad("Not matched", 403);
  const last = messages[messages.length - 1] ?? null;

  let fresh: string | null = null;
  let pending: "opener" | "return" | null = !last ? "opener" : needsReturnOpener(last) ? "return" : null;
  const opener = pending === "opener" ? pickOpener(character, user.firstName) : null;
  const release = opener ? claimOpener(user.id, character.id) : null;
  if (opener && release) {
    try {
      const msg = await store.addMessage({ userId: user.id, characterId: character.id, sender: "character", content: opener, kind: "opener" });
      messages.push(msg);
      fresh = msg.id;
      pending = null;
    } finally {
      release();
    }
  }
  return NextResponse.json({ character: toPublic(character), messages, pending, fresh });
}
