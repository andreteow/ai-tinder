import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AppEvent, Fact, FactCategory, Forgotten, Match, Message, UserRecord } from "../types";
import type { NewMessage, Store } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
const toMessage = (r: any): Message => ({
  id: String(r.id),
  userId: r.user_id,
  characterId: r.character_id,
  sender: r.sender,
  content: r.content,
  kind: r.kind,
  createdAt: r.created_at,
});
const toFact = (r: any): Fact => ({
  id: String(r.id),
  userId: r.user_id,
  characterId: r.character_id,
  category: r.category,
  text: r.text,
  learnedAt: r.learned_at,
  updatedAt: r.updated_at,
});
const toForgotten = (r: any): Forgotten => ({ id: String(r.id), text: r.text, forgottenAt: r.forgotten_at });
const toMatch = (r: any): Match => ({ userId: r.user_id, characterId: r.character_id, createdAt: r.created_at });

function check<T>(res: { data: T; error: { message: string } | null }, what: string): T {
  if (res.error) throw new Error(`[supabase] ${what}: ${res.error.message}`);
  return res.data;
}

/** Supabase Postgres store. Uses the service-role key, so it must only run on the server. */
export class SupabaseStore implements Store {
  readonly kind = "supabase" as const;
  private db: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.db = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  }

  async upsertUser(id: string, firstName: string): Promise<UserRecord> {
    const r = check(
      await this.db
        .from("users")
        .upsert({ id, first_name: firstName, last_seen_at: new Date().toISOString() })
        .select()
        .single(),
      "upsertUser",
    ) as any;
    return { id: r.id, firstName: r.first_name, createdAt: r.created_at };
  }
  async getUser(id: string) {
    const r = check(await this.db.from("users").select().eq("id", id).maybeSingle(), "getUser") as any;
    return r ? { id: r.id, firstName: r.first_name, createdAt: r.created_at } : null;
  }
  async logEvent(e: AppEvent) {
    check(
      await this.db
        .from("events")
        .insert({ user_id: e.userId, type: e.type, character_id: e.characterId ?? null, data: e.data ?? {} }),
      "logEvent",
    );
  }
  async createMatch(userId: string, characterId: string) {
    const res = await this.db
      .from("matches")
      .upsert({ user_id: userId, character_id: characterId }, { onConflict: "user_id,character_id", ignoreDuplicates: true })
      .select();
    return (check(res, "createMatch") as any[]).length > 0;
  }
  async getMatch(userId: string, characterId: string) {
    const r = check(
      await this.db.from("matches").select().eq("user_id", userId).eq("character_id", characterId).maybeSingle(),
      "getMatch",
    );
    return r ? toMatch(r) : null;
  }
  async listMatches(userId: string) {
    const rows = check(
      await this.db.from("matches").select().eq("user_id", userId).order("created_at", { ascending: true }),
      "listMatches",
    ) as any[];
    return rows.map(toMatch);
  }
  async addMessage(m: NewMessage) {
    const r = check(
      await this.db
        .from("messages")
        .insert({ user_id: m.userId, character_id: m.characterId, sender: m.sender, content: m.content, kind: m.kind ?? "chat" })
        .select()
        .single(),
      "addMessage",
    );
    return toMessage(r);
  }
  async listMessages(userId: string, characterId: string, limit?: number) {
    let q = this.db
      .from("messages")
      .select()
      .eq("user_id", userId)
      .eq("character_id", characterId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });
    q = q.limit(limit ?? 1000);
    const rows = check(await q, "listMessages") as any[];
    return rows.map(toMessage).reverse();
  }
  async lastMessage(userId: string, characterId: string) {
    return (await this.listMessages(userId, characterId, 1))[0] ?? null;
  }
  async countUserMessages(userId: string, characterId: string) {
    const res = await this.db
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("character_id", characterId)
      .eq("sender", "user");
    if (res.error) throw new Error(`[supabase] countUserMessages: ${res.error.message}`);
    return res.count ?? 0;
  }
  async listFacts(userId: string, characterId: string) {
    const rows = check(
      await this.db
        .from("facts")
        .select()
        .eq("user_id", userId)
        .eq("character_id", characterId)
        .order("learned_at", { ascending: true }),
      "listFacts",
    ) as any[];
    return rows.map(toFact);
  }
  async addFact(userId: string, characterId: string, category: FactCategory, text: string) {
    const r = check(
      await this.db.from("facts").insert({ user_id: userId, character_id: characterId, category, text }).select().single(),
      "addFact",
    );
    return toFact(r);
  }
  async updateFact(userId: string, characterId: string, id: string, text: string, category?: FactCategory) {
    const patch: Record<string, string> = { text, updated_at: new Date().toISOString() };
    if (category) patch.category = category;
    check(
      await this.db.from("facts").update(patch).eq("id", id).eq("user_id", userId).eq("character_id", characterId),
      "updateFact",
    );
  }
  async deleteFact(userId: string, characterId: string, id: string) {
    const rows = check(
      await this.db.from("facts").delete().eq("id", id).eq("user_id", userId).eq("character_id", characterId).select(),
      "deleteFact",
    ) as any[];
    return rows.length > 0;
  }
  async listForgotten(userId: string, characterId: string) {
    const rows = check(
      await this.db
        .from("forgotten")
        .select()
        .eq("user_id", userId)
        .eq("character_id", characterId)
        .order("forgotten_at", { ascending: true }),
      "listForgotten",
    ) as any[];
    return rows.map(toForgotten);
  }
  async addForgotten(userId: string, characterId: string, text: string) {
    check(await this.db.from("forgotten").insert({ user_id: userId, character_id: characterId, text }), "addForgotten");
  }
  async removeForgotten(userId: string, characterId: string, id: string) {
    check(
      await this.db.from("forgotten").delete().eq("id", id).eq("user_id", userId).eq("character_id", characterId),
      "removeForgotten",
    );
  }
  async getSummary(userId: string, characterId: string) {
    const r = check(
      await this.db.from("summaries").select("summary").eq("user_id", userId).eq("character_id", characterId).maybeSingle(),
      "getSummary",
    ) as any;
    return r?.summary ?? "";
  }
  async setSummary(userId: string, characterId: string, summary: string) {
    check(
      await this.db
        .from("summaries")
        .upsert(
          { user_id: userId, character_id: characterId, summary, updated_at: new Date().toISOString() },
          { onConflict: "user_id,character_id" },
        ),
      "setSummary",
    );
  }
}
