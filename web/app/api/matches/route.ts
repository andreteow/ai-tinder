import { NextResponse } from "next/server";
import { bad, isUuid } from "@/lib/api";
import { getCharacter, toPublic } from "@/lib/characters";
import { getStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  // Her id is her key: read it from a header so it stays out of URLs and access logs (query kept for old clients).
  const userId = req.headers.get("x-user-id") ?? new URL(req.url).searchParams.get("userId");
  if (!isUuid(userId)) return bad("Missing user", 401);
  const store = getStore();
  const matches = await store.listMatches(userId);
  const rows = await Promise.all(
    matches.map(async (m) => {
      const c = getCharacter(m.characterId);
      if (!c) return null;
      const last = await store.lastMessage(userId, m.characterId);
      return { character: toPublic(c), lastMessage: last, matchedAt: m.createdAt };
    }),
  );
  const list = rows
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .sort((a, b) => (b.lastMessage?.createdAt ?? b.matchedAt).localeCompare(a.lastMessage?.createdAt ?? a.matchedAt));
  return NextResponse.json({ matches: list });
}
