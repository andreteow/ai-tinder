"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { PublicCharacter } from "./types";

export interface LocalUser {
  id: string;
  firstName: string;
}

const KEY = "towr.user";
const SWIPED = "towr.swiped";

export function getLocalUser(): LocalUser | null {
  if (typeof window === "undefined") return null;
  try {
    const u = JSON.parse(localStorage.getItem(KEY) || "null");
    return u && typeof u.id === "string" ? u : null;
  } catch {
    return null;
  }
}

export function saveLocalUser(u: LocalUser) {
  localStorage.setItem(KEY, JSON.stringify(u));
}

/**
 * Her id is also the private key to her chats, so it must be unguessable: 122 random bits from
 * the browser's cryptographically secure generator (never Math.random). Falls back to
 * getRandomValues on older browsers that lack randomUUID.
 */
export function newUserId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; // version 4
  b[8] = (b[8] & 0x3f) | 0x80; // RFC 4122 variant
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** The private "keep your chats" link. The id goes after #, so it is never sent to the server in the page request. */
export const keepLink = (id: string) => `${location.origin}/restore#${id}`;

export const KEEP_NUDGE = "towr.keepNudged";

export const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export function getSwiped(): Record<string, "left" | "right"> {
  try {
    return JSON.parse(localStorage.getItem(SWIPED) || "{}");
  } catch {
    return {};
  }
}
export function setSwiped(id: string, dir: "left" | "right") {
  localStorage.setItem(SWIPED, JSON.stringify({ ...getSwiped(), [id]: dir }));
}
/** After restoring her chats on a new device: hide the men she already matched with from Discover. */
export function setSwipedAll(rightIds: string[]) {
  localStorage.setItem(SWIPED, JSON.stringify(Object.fromEntries(rightIds.map((id) => [id, "right"]))));
}
export function clearPassed() {
  const s = getSwiped();
  for (const k of Object.keys(s)) if (s[k] === "left") delete s[k];
  localStorage.setItem(SWIPED, JSON.stringify(s));
}

/** Returns the local user once the gate has been passed; otherwise sends her to the gate. */
export function useUser(): LocalUser | null {
  const router = useRouter();
  const [user, setUser] = useState<LocalUser | null>(null);
  useEffect(() => {
    const u = getLocalUser();
    if (!u) {
      router.replace("/");
      return;
    }
    // Once per browser session: make sure the server knows her and log session_start.
    const fresh = !sessionStorage.getItem("towr.session");
    sessionStorage.setItem("towr.session", "1");
    const sync = fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: u.id, firstName: u.firstName, newSession: fresh, path: location.pathname }),
    }).catch(() => undefined);
    sessionReady = sync.then(() => undefined);
    // Only the first page of a browser session waits for the server; after that this sync is a
    // background refresh and is not allowed to delay the page (e.g. his reply after a match).
    if (fresh) sync.finally(() => setUser(u));
    else setUser(u);
  }, [router]);
  return user;
}

let sessionReady: Promise<void> = Promise.resolve();
export const whenSessionReady = () => sessionReady;

let configCache: Promise<{ demoMode: boolean; storage: string }> | null = null;
export function getConfig() {
  configCache ??= fetch("/api/config").then((r) => r.json());
  return configCache;
}

let charactersCache: Promise<PublicCharacter[]> | null = null;
export function getCharacters() {
  charactersCache ??= fetch("/api/characters")
    .then((r) => r.json())
    .then((d) => d.characters as PublicCharacter[]);
  return charactersCache;
}

export async function postJson<T = unknown>(url: string, body: unknown, method = "POST"): Promise<T> {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  return res.json() as Promise<T>;
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.round(diff / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
