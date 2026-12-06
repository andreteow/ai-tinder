import { NextResponse } from "next/server";
import { bad, isUuid, readJson } from "@/lib/api";
import { getStore } from "@/lib/storage";

/**
 * Opening her private link on another device. The id comes from the URL fragment, read in the
 * browser and sent here in the body (never in a URL). Says only whether that id exists, and her
 * first name; there is no way to list or search users.
 * POST { userId }               -> { firstName } or 404
 * POST { userId, restored: true } -> logs link_restored once she is switched over
 */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (!isUuid(body.userId)) return bad("That link isn't complete", 400);
  const store = getStore();
  const user = await store.getUser(body.userId);
  if (!user) return bad("Unknown link", 404);
  if (body.restored === true) await store.logEvent({ userId: user.id, type: "link_restored" });
  return NextResponse.json({ firstName: user.firstName });
}
