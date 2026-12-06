import { NextResponse } from "next/server";
import { bad, readJson, requirePair, str } from "@/lib/api";

/** Every right swipe is a match. No scarcity. */
export async function POST(req: Request) {
  const body = await readJson(req);
  const direction = body.direction === "right" ? "right" : body.direction === "left" ? "left" : null;
  if (!direction) return bad("direction must be left or right");
  const pair = await requirePair(body.userId, str(body.characterId, 100));
  if ("error" in pair) return pair.error;
  const { store, user, character } = pair;
  await store.logEvent({ userId: user.id, type: "swipe", characterId: character.id, data: { direction } });
  if (direction === "left") return NextResponse.json({ matched: false });
  const created = await store.createMatch(user.id, character.id);
  if (created) await store.logEvent({ userId: user.id, type: "match", characterId: character.id });
  return NextResponse.json({ matched: true });
}
