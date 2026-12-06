import { NextResponse } from "next/server";
import { bad, isUuid, readJson, str } from "@/lib/api";
import { getStore } from "@/lib/storage";

/** Called once per browser session. Re-creates the user if the store lost it (in-memory restarts). */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (!isUuid(body.userId)) return bad("Missing user id");
  const firstName = str(body.firstName, 40).trim() || "you";
  const store = getStore();
  await store.upsertUser(body.userId, firstName);
  if (body.newSession === true) {
    await store.logEvent({ userId: body.userId, type: "session_start", data: { path: str(body.path, 200) } });
  }
  return NextResponse.json({ ok: true });
}
