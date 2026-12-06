import { NextResponse } from "next/server";
import { bad, isUuid, readJson, str } from "@/lib/api";
import { isSeeking } from "@/lib/pronouns";
import { getStore } from "@/lib/storage";

/**
 * Gate passed: 18+ confirmed, AI-fiction notice accepted, first name given, and who she wants to
 * meet (kept in her browser; logged here as preference_set with source "gate").
 */
export async function POST(req: Request) {
  const body = await readJson(req);
  const firstName = str(body.firstName, 40).trim();
  if (!isUuid(body.userId)) return bad("Missing user id");
  if (!firstName) return bad("First name required");
  if (body.adult !== true || body.acceptedFiction !== true) return bad("Confirmation required");
  const store = getStore();
  await store.upsertUser(body.userId, firstName);
  await store.logEvent({ userId: body.userId, type: "gate_passed", data: { firstName } });
  if (isSeeking(body.preference)) {
    await store.logEvent({ userId: body.userId, type: "preference_set", data: { preference: body.preference, previous: null, source: "gate" } });
  }
  return NextResponse.json({ ok: true });
}
