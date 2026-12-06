import { randomUUID } from "crypto";
import type { AppEvent, Fact, Forgotten, Match, Message, UserRecord } from "../types";
import type { NewMessage, Store } from "./types";

interface Db {
  users: Map<string, UserRecord>;
  matches: Match[];
  messages: Message[];
  facts: Fact[];
  summaries: Map<string, string>;
  forgotten: (Forgotten & { userId: string; characterId: string })[];
  events: (AppEvent & { createdAt: string })[];
}

// Keep one copy across hot reloads and route bundles in dev.
const g = globalThis as unknown as { __memoryDb?: Db };
const db: Db =
  g.__memoryDb ??
  (g.__memoryDb = { users: new Map(), matches: [], messages: [], facts: [], summaries: new Map(), forgotten: [], events: [] });

const pair = (u: string, c: string) => `${u}::${c}`;
const now = () => new Date().toISOString();

/** In-memory store for local review without Supabase. Data is lost on restart. */
export class MemoryStore implements Store {
  readonly kind = "memory" as const;

  async upsertUser(id: string, firstName: string) {
    const existing = db.users.get(id);
    const rec = { id, firstName, createdAt: existing?.createdAt ?? now() };
    db.users.set(id, rec);
    return rec;
  }
  async getUser(id: string) {
    return db.users.get(id) ?? null;
  }
  async logEvent(event: AppEvent) {
    db.events.push({ ...event, createdAt: now() });
  }
  async createMatch(userId: string, characterId: string) {
    if (db.matches.some((m) => m.userId === userId && m.characterId === characterId)) return false;
    db.matches.push({ userId, characterId, createdAt: now() });
    return true;
  }
  async getMatch(userId: string, characterId: string) {
    return db.matches.find((m) => m.userId === userId && m.characterId === characterId) ?? null;
  }
  async listMatches(userId: string) {
    return db.matches.filter((m) => m.userId === userId);
  }
  async addMessage(m: NewMessage) {
    const msg: Message = { id: randomUUID(), kind: "chat", ...m, createdAt: now() };
    db.messages.push(msg);
    return msg;
  }
  async listMessages(userId: string, characterId: string, limit?: number) {
    const all = db.messages.filter((m) => m.userId === userId && m.characterId === characterId);
    return limit ? all.slice(-limit) : all;
  }
  async lastMessage(userId: string, characterId: string) {
    const all = await this.listMessages(userId, characterId, 1);
    return all[0] ?? null;
  }
  async countUserMessages(userId: string, characterId: string) {
    return db.messages.filter((m) => m.userId === userId && m.characterId === characterId && m.sender === "user").length;
  }
  async listFacts(userId: string, characterId: string) {
    return db.facts.filter((f) => f.userId === userId && f.characterId === characterId);
  }
  async addFact(userId: string, characterId: string, category: Fact["category"], text: string) {
    const f: Fact = { id: randomUUID(), userId, characterId, category, text, learnedAt: now(), updatedAt: now() };
    db.facts.push(f);
    return f;
  }
  async updateFact(userId: string, characterId: string, id: string, text: string, category?: Fact["category"]) {
    const f = db.facts.find((x) => x.id === id && x.userId === userId && x.characterId === characterId);
    if (!f) return;
    f.text = text;
    if (category) f.category = category;
    f.updatedAt = now();
  }
  async deleteFact(userId: string, characterId: string, id: string) {
    const i = db.facts.findIndex((x) => x.id === id && x.userId === userId && x.characterId === characterId);
    if (i < 0) return false;
    db.facts.splice(i, 1);
    return true;
  }
  async listForgotten(userId: string, characterId: string) {
    return db.forgotten
      .filter((f) => f.userId === userId && f.characterId === characterId)
      .map(({ id, text, forgottenAt }) => ({ id, text, forgottenAt }));
  }
  async addForgotten(userId: string, characterId: string, text: string) {
    db.forgotten.push({ id: randomUUID(), userId, characterId, text, forgottenAt: now() });
  }
  async removeForgotten(userId: string, characterId: string, id: string) {
    db.forgotten = db.forgotten.filter((f) => !(f.id === id && f.userId === userId && f.characterId === characterId));
  }
  async getSummary(userId: string, characterId: string) {
    return db.summaries.get(pair(userId, characterId)) ?? "";
  }
  async setSummary(userId: string, characterId: string, summary: string) {
    db.summaries.set(pair(userId, characterId), summary);
  }
}
