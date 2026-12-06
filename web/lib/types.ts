export interface Character {
  id: string;
  name: string;
  age: number;
  occupation: string;
  location: string;
  trope: string;
  hook: string;
  tags: string[];
  bio: string;
  appearance: string;
  personality: string;
  voice: string;
  backstory: string;
  arc: string[];
  boundaries: string;
  opening_messages: string[];
  memory_style: string;
  /** Main profile photo. */
  photo: string;
  /** "man" | "woman". Missing in older data: treated as "man" by the loader. */
  gender: "man" | "woman";
  /** Who the character is written for. Currently always "women" (the user is always a woman). */
  interested_in?: string;
  /** Up to 7 photo paths, main photo first. Missing or empty in older data: the loader uses [photo]. */
  photos: string[];
  /** Internal image-generation notes. Never sent to the browser. */
  photo_scenes?: string[];
}

/** What the browser is allowed to see about a character. */
export type PublicCharacter = Pick<
  Character,
  "id" | "name" | "age" | "occupation" | "location" | "trope" | "hook" | "tags" | "bio" | "photo" | "gender" | "photos"
>;

export type Sender = "user" | "character";
/** opener = his first text after the match; return = callback after she was away. */
export type MessageKind = "chat" | "opener" | "return";

export interface Message {
  id: string;
  userId: string;
  characterId: string;
  sender: Sender;
  content: string;
  kind: MessageKind;
  createdAt: string; // ISO
}

export type FactCategory =
  | "identity"
  | "work"
  | "people"
  | "plans"
  | "worries"
  | "preferences"
  | "about_him"
  | "other";

export interface Fact {
  id: string;
  userId: string;
  characterId: string;
  category: FactCategory;
  text: string; // plain words, second person: "You have a job interview on Thursday"
  learnedAt: string; // ISO
  updatedAt: string; // ISO
}

/** A fact she deleted on the memory screen. He must act as if he never learned it. */
export interface Forgotten {
  id: string;
  text: string; // the deleted fact, as it was worded
  forgottenAt: string; // ISO
}

export interface Match {
  userId: string;
  characterId: string;
  createdAt: string;
}

export interface UserRecord {
  id: string;
  firstName: string;
  createdAt: string;
}

export type EventType =
  | "gate_passed"
  | "swipe"
  | "match"
  | "message_sent"
  | "session_start"
  | "memory_opened"
  | "fact_deleted"
  | "link_created"
  | "link_restored"
  /** She chose or changed who she wants to meet (data.preference, data.previous, data.source). */
  | "preference_set"
  /** She looked past a character's first photo (data.highest = highest photo number reached, data.total). Once per character per session. */
  | "photos_viewed";

export interface AppEvent {
  userId: string;
  type: EventType;
  characterId?: string | null;
  data?: Record<string, unknown>;
}

/** One change to the fact list, produced by an extractor. */
export type FactOp =
  | { op: "add"; category: FactCategory; text: string }
  | { op: "update"; id: string; text: string; category?: FactCategory }
  | { op: "delete"; id: string }
  /** She told him a forgotten thing again in her new message, so it is no longer forgotten. */
  | { op: "unforget"; id: string };
