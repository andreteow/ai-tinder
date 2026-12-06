import "server-only";
import { hasSupabase } from "../config";
import { MemoryStore } from "./memory";
import { SupabaseStore } from "./supabase";
import type { Store } from "./types";

let store: Store | null = null;

/** Supabase when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set, otherwise in-memory. */
export function getStore(): Store {
  if (store) return store;
  store = hasSupabase()
    ? new SupabaseStore(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
    : new MemoryStore();
  return store;
}

export type { Store } from "./types";
