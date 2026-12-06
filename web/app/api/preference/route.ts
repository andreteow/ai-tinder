import { NextResponse } from "next/server";
import { bad, isUuid, readJson } from "@/lib/api";
import { isSeeking } from "@/lib/pronouns";
import { getStore } from "@/lib/storage";

/**
 * She chose or changed who she wants to meet. The choice itself lives in her browser (no schema
 * change); this only logs a preference_set event so we can see it in the data.
 * POST { userId, preference: "men" | "women" | "everyone", previous?, source: "discover" | "prompt" }
 */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (!isUuid(body.userId)) return bad("Missing user", 401);
  if (!isSeeking(body.preference)) return bad("preference must be men, women or everyone");
  const store = getStore();
  if (!(await store.getUser(body.userId))) return bad("Unknown user", 401);
  const source = body.source === "prompt" ? "prompt" : "discover";
  const previous = isSeeking(body.previous) ? body.previous : null;
  await store.logEvent({ userId: body.userId, type: "preference_set", data: { preference: body.preference, previous, source } });
  return NextResponse.json({ ok: true });
}
