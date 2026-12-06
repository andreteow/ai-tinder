import { NextResponse } from "next/server";
import { bad, readJson, requirePair } from "@/lib/api";

const WHERE = ["card", "profile"];

/**
 * Photo views, logged sparingly: the browser sends at most one per character per session, with
 * the highest photo number she reached (only when she went past the first photo).
 * POST { userId, characterId, highest, total, where: ["card" | "profile"] }
 */
export async function POST(req: Request) {
  const body = await readJson(req);
  const pair = await requirePair(body.userId, typeof body.characterId === "string" ? body.characterId.slice(0, 100) : "");
  if ("error" in pair) return pair.error;
  const { store, user, character } = pair;
  const max = character.photos.length;
  const highest = Math.round(Number(body.highest));
  if (!Number.isFinite(highest) || highest < 1 || highest > max) return bad("highest out of range");
  const total = Math.min(max, Math.max(highest, Math.round(Number(body.total)) || highest));
  const where = Array.isArray(body.where) ? WHERE.filter((w) => (body.where as unknown[]).includes(w)) : [];
  await store.logEvent({ userId: user.id, type: "photos_viewed", characterId: character.id, data: { highest, total, where } });
  return NextResponse.json({ ok: true });
}
