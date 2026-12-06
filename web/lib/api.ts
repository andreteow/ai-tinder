import "server-only";
import { NextResponse } from "next/server";
import { getCharacter } from "./characters";
import { getStore } from "./storage";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);
export const bad = (msg: string, status = 400) => NextResponse.json({ error: msg }, { status });

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.slice(0, max) : "");

/** Loads the user and character for a request, or returns an error response. */
export async function requirePair(userId: unknown, characterId: string) {
  if (!isUuid(userId)) return { error: bad("Missing user", 401) } as const;
  const store = getStore();
  const user = await store.getUser(userId);
  if (!user) return { error: bad("Unknown user", 401) } as const;
  const character = getCharacter(characterId);
  if (!character) return { error: bad("Unknown character", 404) } as const;
  return { store, user, character } as const;
}
