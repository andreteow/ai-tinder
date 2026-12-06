import { after, NextResponse } from "next/server";
import { bad, readJson, requirePair, str } from "@/lib/api";
import { refreshSummary } from "@/lib/memory";
import { getModel } from "@/lib/model";

export const dynamic = "force-dynamic";

/** "What he remembers about you": the facts in plain words. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Her id is her key: read it from a header so it stays out of URLs and access logs (query kept for old clients).
  const pair = await requirePair(req.headers.get("x-user-id") ?? new URL(req.url).searchParams.get("userId"), id);
  if ("error" in pair) return pair.error;
  const { store, user, character } = pair;
  const facts = await store.listFacts(user.id, character.id);
  await store.logEvent({ userId: user.id, type: "memory_opened", characterId: character.id, data: { facts: facts.length } });
  return NextResponse.json({ facts });
}

/**
 * Forget one fact. It is kept as a "forgotten" entry so every later prompt tells him to ignore
 * it in the old messages (which are not changed), and the summary is rewritten without it.
 */
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await readJson(req);
  const pair = await requirePair(body.userId, id);
  if ("error" in pair) return pair.error;
  const { store, user, character } = pair;
  const factId = str(body.factId, 100);
  const fact = (await store.listFacts(user.id, character.id)).find((f) => f.id === factId);
  if (!fact) return bad("Not found", 404);
  await store.deleteFact(user.id, character.id, factId);
  await store.addForgotten(user.id, character.id, fact.text);
  await store.logEvent({ userId: user.id, type: "fact_deleted", characterId: character.id, data: { category: fact.category } });
  after(() =>
    refreshSummary({
      store,
      model: getModel(),
      character,
      userId: user.id,
      userFirstName: user.firstName,
    }).catch((e) => console.error("[memory]", e)),
  );
  return NextResponse.json({ ok: true });
}
