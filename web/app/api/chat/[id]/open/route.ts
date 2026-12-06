import { NextResponse } from "next/server";
import { bad, readJson, requirePair } from "@/lib/api";
import { needsReturnOpener } from "@/lib/chat";
import { toPublic } from "@/lib/characters";

/** Loads the chat and says whether he should text first (opener or return callback). */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await readJson(req);
  const pair = await requirePair(body.userId, id);
  if ("error" in pair) return pair.error;
  const { store, user, character } = pair;
  if (!(await store.getMatch(user.id, character.id))) return bad("Not matched", 403);
  const messages = await store.listMessages(user.id, character.id);
  const last = messages[messages.length - 1] ?? null;
  const pending = !last ? "opener" : needsReturnOpener(last) ? "return" : null;
  return NextResponse.json({ character: toPublic(character), messages, pending });
}
