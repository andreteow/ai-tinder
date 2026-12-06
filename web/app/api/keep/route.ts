import { NextResponse } from "next/server";
import { bad, isUuid, readJson } from "@/lib/api";
import { getStore } from "@/lib/storage";

const METHODS = ["copy", "share", "email"] as const;

/** "Keep your chats": she copied, shared or emailed her private link. Only logs the event. */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (!isUuid(body.userId)) return bad("Missing user", 401);
  const store = getStore();
  if (!(await store.getUser(body.userId))) return bad("Unknown user", 401);
  const method = METHODS.find((m) => m === body.method) ?? "copy";
  const source = body.source === "nudge" ? "nudge" : "chats";
  await store.logEvent({ userId: body.userId, type: "link_created", data: { method, source } });
  return NextResponse.json({ ok: true });
}
