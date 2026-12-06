import "server-only";
import fs from "fs";
import path from "path";
import type { Character, PublicCharacter } from "./types";

let cache: { source: string; list: Character[] } | null = null;

// Statically scoped paths so the bundler traces exactly these two files.
const REAL = () => path.join(process.cwd(), "..", "data", "characters.json"); // repo-root data (preferred)
const SAMPLE = () => path.join(process.cwd(), "data", "characters.sample.json"); // placeholder fallback

function readIfExists(file: string): unknown {
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/** Loads characters, preferring ../data/characters.json and falling back to the sample. */
export function loadCharacters(): Character[] {
  for (const [source, file] of [
    ["real", REAL()],
    ["sample", SAMPLE()],
  ] as const) {
    if (cache && cache.source === source && process.env.NODE_ENV === "production") return cache.list;
    try {
      const parsed = readIfExists(file);
      if (!Array.isArray(parsed) || parsed.length === 0) continue;
      const list = (parsed as Character[]).map((c) => ({
        ...c,
        tags: Array.isArray(c.tags) ? c.tags.slice(0, 3) : [],
        opening_messages: Array.isArray(c.opening_messages) ? c.opening_messages : [],
        arc: Array.isArray(c.arc) ? c.arc : [],
        photo: c.photo || `/characters/${c.id}.jpg`,
      }));
      cache = { source, list };
      return list;
    } catch (err) {
      console.error(`[characters] could not parse ${file}:`, err);
    }
  }
  return [];
}

export function getCharacter(id: string): Character | undefined {
  return loadCharacters().find((c) => c.id === id);
}

export function toPublic(c: Character): PublicCharacter {
  const { id, name, age, occupation, location, trope, hook, tags, bio, photo } = c;
  return { id, name, age, occupation, location, trope, hook, tags, bio, photo };
}
