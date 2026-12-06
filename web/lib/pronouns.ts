/**
 * Pronouns for a character, driven by the `gender` field (missing = "man").
 * Shared by the UI and the model prompts. The user is always "she/her".
 */
export type Gender = "man" | "woman";

export interface Pronouns {
  he: string; // he / she
  him: string; // him / her
  his: string; // his / her
  He: string;
  Him: string;
  His: string;
  /** "man" / "woman" */
  noun: string;
}

const MAN: Pronouns = { he: "he", him: "him", his: "his", He: "He", Him: "Him", His: "His", noun: "man" };
const WOMAN: Pronouns = { he: "she", him: "her", his: "her", He: "She", Him: "Her", His: "Her", noun: "woman" };

export const normalizeGender = (g: unknown): Gender => (g === "woman" ? "woman" : "man");

export function pronouns(g: unknown): Pronouns {
  return normalizeGender(g) === "woman" ? WOMAN : MAN;
}

/** Who she wants to meet. Stored only in her browser, next to her identity. */
export type Seeking = "men" | "women" | "everyone";
export const SEEKING_OPTIONS: { value: Seeking; label: string }[] = [
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
  { value: "everyone", label: "Everyone" },
];
export const isSeeking = (v: unknown): v is Seeking => v === "men" || v === "women" || v === "everyone";

export function matchesSeeking(gender: unknown, seeking: Seeking): boolean {
  if (seeking === "everyone") return true;
  return (seeking === "women") === (normalizeGender(gender) === "woman");
}
