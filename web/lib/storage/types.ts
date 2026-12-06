import type { AppEvent, Fact, FactCategory, Forgotten, Match, Message, MessageKind, Sender, UserRecord } from "../types";

export interface NewMessage {
  userId: string;
  characterId: string;
  sender: Sender;
  content: string;
  kind?: MessageKind;
}

/** Everything the app persists. One interface, two implementations (memory, Supabase). */
export interface Store {
  readonly kind: "memory" | "supabase";

  upsertUser(id: string, firstName: string): Promise<UserRecord>;
  getUser(id: string): Promise<UserRecord | null>;

  logEvent(event: AppEvent): Promise<void>;

  /** Returns true if a new match was created. */
  createMatch(userId: string, characterId: string): Promise<boolean>;
  getMatch(userId: string, characterId: string): Promise<Match | null>;
  listMatches(userId: string): Promise<Match[]>;

  addMessage(m: NewMessage): Promise<Message>;
  /** Oldest first. If limit is given, returns the most recent `limit` messages. */
  listMessages(userId: string, characterId: string, limit?: number): Promise<Message[]>;
  lastMessage(userId: string, characterId: string): Promise<Message | null>;
  countUserMessages(userId: string, characterId: string): Promise<number>;

  listFacts(userId: string, characterId: string): Promise<Fact[]>;
  addFact(userId: string, characterId: string, category: FactCategory, text: string): Promise<Fact>;
  updateFact(userId: string, characterId: string, id: string, text: string, category?: FactCategory): Promise<void>;
  deleteFact(userId: string, characterId: string, id: string): Promise<boolean>;

  /** Facts she deleted, oldest first. Her messages are kept; these tell him to ignore them. */
  listForgotten(userId: string, characterId: string): Promise<Forgotten[]>;
  addForgotten(userId: string, characterId: string, text: string): Promise<void>;
  removeForgotten(userId: string, characterId: string, id: string): Promise<void>;

  getSummary(userId: string, characterId: string): Promise<string>;
  setSummary(userId: string, characterId: string, summary: string): Promise<void>;
}
