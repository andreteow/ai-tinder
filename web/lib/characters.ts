import "server-only";
import fs from "fs";
import path from "path";
import { normalizeGender } from "./pronouns";
import type { Character, PublicCharacter } from "./types";

let cache: { source: string; list: Character[] } | null = null;

// Statically scoped paths so the bundler traces exactly these two files.
const REAL = () => path.join(process.cwd(), "..", "data", "characters.json"); // repo-root data (preferred)
const SAMPLE = () => path.join(process.cwd(), "data", "characters.sample.json"); // placeholder fallback

/**
 * TEST ONLY: CHARACTERS_FILE points the loader at another JSON file (absolute, or relative to web/),
 * e.g. a fixture with mixed genders and multi-photo galleries. Never set it in production.
 */
const OVERRIDE = () => {
  const f = process.env.CHARACTERS_FILE?.trim();
  return f ? path.resolve(/* turbopackIgnore: true */ process.cwd(), f) : null;
};

const MAX_PHOTOS = 7;

function readIfExists(file: string): unknown {
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/** Fills safe defaults for fields older data may lack (gender, photos). */
function normalize(c: Character): Character {
  const photo = (typeof c.photo === "string" && c.photo) || `/characters/${c.id}.jpg`;
  const photos = (Array.isArray(c.photos) ? c.photos : [])
    .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
    .slice(0, MAX_PHOTOS);
  return {
    ...c,
    tags: Array.isArray(c.tags) ? c.tags.slice(0, 3) : [],
    opening_messages: Array.isArray(c.opening_messages) ? c.opening_messages : [],
    arc: Array.isArray(c.arc) ? c.arc : [],
    gender: normalizeGender(c.gender),
    photo: photos[0] && !c.photo ? photos[0] : photo,
    photos: photos.length ? photos : [photo],
  };
}

/** Loads characters, preferring ../data/characters.json and falling back to the sample. */
export function loadCharacters(): Character[] {
  const override = OVERRIDE();
  const sources: (readonly [string, string])[] = override
    ? [["override", override]]
    : [
        ["real", REAL()],
        ["sample", SAMPLE()],
      ];
  for (const [source, file] of sources) {
    if (cache && cache.source === source && process.env.NODE_ENV === "production") return cache.list;
    try {
      const parsed = readIfExists(file);
      if (!Array.isArray(parsed) || parsed.length === 0) continue;
      const list = (parsed as Character[]).map(normalize);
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

/** Only what the browser may see. photo_scenes, appearance and the character bible stay on the server. */
export function toPublic(c: Character): PublicCharacter {
  const { id, name, age, occupation, location, trope, hook, tags, bio, photo, gender, photos } = c;
  return { id, name, age, occupation, location, trope, hook, tags, bio, photo, gender, photos };
}
