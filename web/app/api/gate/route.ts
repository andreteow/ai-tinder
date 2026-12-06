import { NextResponse } from "next/server";
import { bad, isUuid, readJson, str } from "@/lib/api";
import { getStore } from "@/lib/storage";

/** Gate passed: 18+ confirmed, AI-fiction notice accepted, first name given. */
export async function POST(req: Request) {
  const body = await readJson(req);
  const firstName = str(body.firstName, 40).trim();
  if (!isUuid(body.userId)) return bad("Missing user id");
  if (!firstName) return bad("First name required");
  if (body.adult !== true || body.acceptedFiction !== true) return bad("Confirmation required");
  const store = getStore();
  await store.upsertUser(body.userId, firstName);
  await store.logEvent({ userId: body.userId, type: "gate_passed", data: { firstName } });
  return NextResponse.json({ ok: true });
}
