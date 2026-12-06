"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isSeeking, type Seeking } from "./pronouns";
import type { PublicCharacter } from "./types";

export interface LocalUser {
  id: string;
  firstName: string;
  /** Who she wants to meet. Browser only (no schema change). Missing for older users and on a restored device. */
  seeking?: Seeking;
}

const KEY = "towr.user";
const SWIPED = "towr.swiped";

export function getLocalUser(): LocalUser | null {
  if (typeof window === "undefined") return null;
  try {
    const u = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!u || typeof u.id !== "string") return null;
    return { id: u.id, firstName: String(u.firstName ?? ""), ...(isSeeking(u.seeking) ? { seeking: u.seeking } : {}) };
  } catch {
    return null;
  }
}

export function saveLocalUser(u: LocalUser) {
  localStorage.setItem(KEY, JSON.stringify(u));
}

/** Saves her choice next to her identity and logs preference_set (source: gate | discover | prompt). */
export function saveSeeking(u: LocalUser, seeking: Seeking, source: "discover" | "prompt"): LocalUser {
  const next = { ...u, seeking };
  saveLocalUser(next);
  if (u.seeking !== seeking) {
    postJson("/api/preference", { userId: u.id, preference: seeking, previous: u.seeking ?? null, source }).catch(() => undefined);
  }
  return next;
}

/** Small stable string hash (FNV-1a), used to give each user her own fixed Discover order. */
function hash32(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  // final avalanche so similar ids spread out
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  return h >>> 0;
}

/**
 * Her own shuffled order, seeded by her id: the same on every reload and device. Each character's
 * place depends only on (her id, its id), so adding characters later does not reshuffle the rest.
 */
export function orderFor<T extends { id: string }>(userId: string, list: T[]): T[] {
  return list
    .map((c) => ({ c, k: hash32(`${userId}:${c.id}`) }))
    .sort((a, b) => a.k - b.k || a.c.id.localeCompare(b.c.id))
    .map((x) => x.c);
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
/** After restoring her chats on a new device: hide the characters she already matched with from Discover. */
export function setSwipedAll(rightIds: string[]) {
  localStorage.setItem(SWIPED, JSON.stringify(Object.fromEntries(rightIds.map((id) => [id, "right"]))));
}
export function countPassed(ids?: Set<string>): number {
  return Object.entries(getSwiped()).filter(([k, v]) => v === "left" && (!ids || ids.has(k))).length;
}
/** Lets her see the ones she passed on again (only those in `ids`, when given). */
export function clearPassed(ids?: Set<string>) {
  const s = getSwiped();
  for (const k of Object.keys(s)) if (s[k] === "left" && (!ids || ids.has(k))) delete s[k];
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

/*
 * Photo views, logged sparingly: at most one photos_viewed event per character per browser
 * session, with the highest photo number she reached. Only when she went past the first photo
 * (the swipe event already covers "saw the first photo"). Sent when the card or profile closes,
 * or when the page is hidden.
 */
const PV = "towr.photoViews";
type PhotoViews = Record<string, { highest: number; total: number; where: string[]; sent?: boolean }>;
const readPV = (): PhotoViews => {
  try {
    return JSON.parse(sessionStorage.getItem(PV) || "{}");
  } catch {
    return {};
  }
};
const writePV = (v: PhotoViews) => sessionStorage.setItem(PV, JSON.stringify(v));

/** index is 0-based; total is how many photos she could see. */
export function notePhotoView(characterId: string, index: number, total: number, where: "card" | "profile") {
  if (typeof window === "undefined") return;
  const all = readPV();
  const cur = all[characterId] ?? { highest: 0, total, where: [] };
  if (cur.sent) return;
  cur.highest = Math.max(cur.highest, index + 1);
  cur.total = Math.max(cur.total, total);
  if (!cur.where.includes(where)) cur.where.push(where);
  all[characterId] = cur;
  writePV(all);
}

export function flushPhotoViews(userId: string, onlyId?: string) {
  if (typeof window === "undefined") return;
  const all = readPV();
  let changed = false;
  for (const [characterId, v] of Object.entries(all)) {
    if (v.sent || v.highest < 2 || (onlyId && onlyId !== characterId)) continue;
    v.sent = true;
    changed = true;
    const body = JSON.stringify({ userId, characterId, highest: v.highest, total: v.total, where: v.where });
    const ok = typeof navigator.sendBeacon === "function" && navigator.sendBeacon("/api/photos", new Blob([body], { type: "application/json" }));
    if (!ok) fetch("/api/photos", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => undefined);
  }
  if (changed) writePV(all);
}
