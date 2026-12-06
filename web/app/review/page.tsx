import type { Metadata } from "next";
import { loadCharacters } from "@/lib/characters";
import type { Character } from "@/lib/types";
import { CastFilter, FilterSection, type CastEntry } from "./CastFilter";
import { Lightbox } from "./Lightbox";
import s from "./review.module.css";

/**
 * Internal, unlisted cast review page for the owner: every character in file order, numbered,
 * with every text field and all photos numbered 1 to 7. Nothing links here; it is noindex.
 * Server component: the text is rendered here, so no character JSON is shipped to the browser
 * (and nothing is added to any other page's bundle). No user id, no writes, no events.
 * `appearance` and `photo_scenes` are internal image prompts and are deliberately not shown.
 */
export const metadata: Metadata = {
  title: "Cast review",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function ReviewPage() {
  const cast = loadCharacters();
  const men = cast.filter((c) => c.gender === "man").length;
  const women = cast.filter((c) => c.gender === "woman").length;
  const entries: CastEntry[] = cast.map((c, i) => ({ id: c.id, name: c.name, n: i + 1, gender: c.gender }));

  return (
    <main className={s.root} data-testid="review">
      <header className={s.header}>
        <h1 className={s.title}>Cast review</h1>
        <p className={s.count} data-testid="review-count">
          {cast.length} characters: {men} {men === 1 ? "man" : "men"}, {women} {women === 1 ? "woman" : "women"}
        </p>
        <p className={s.howto}>
          {"Tell Claude the names or photo numbers you want changed, e.g. 'Samir photo 5' or 'replace Paolo'."}
        </p>
      </header>

      <CastFilter entries={entries}>
        {cast.map((c, i) => (
          <FilterSection key={c.id} id={c.id} name={c.name} n={i + 1} gender={c.gender} className={s.section}>
            <CharacterBody c={c} n={i + 1} />
          </FilterSection>
        ))}
      </CastFilter>

      <Lightbox />
    </main>
  );
}

function CharacterBody({ c, n }: { c: Character; n: number }) {
  const photos = c.photos;
  return (
    <>
      <div className={s.head}>
        <h2 className={s.name}>
          <span className={s.num}>{n}.</span> {c.name} <span className={s.age}>{c.age}</span>
          <span className={s.gender}>{c.gender === "woman" ? "Woman" : "Man"}</span>
        </h2>
        <p className={s.meta}>
          {c.occupation} · {c.location}
        </p>
        <p className={s.meta}>
          <span className={s.label}>Trope</span> {c.trope}
        </p>
        {c.tags.length > 0 && (
          <ul className={s.tags}>
            {c.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
        {c.hook && <p className={s.hook}>“{c.hook}”</p>}
      </div>

      <ol className={s.photos} aria-label={`${c.name}'s photos`} data-testid="photos">
        {photos.map((src, i) => (
          <li key={src + i} className={s.photoItem}>
            <button
              type="button"
              className={s.photo}
              data-lb={src}
              data-lb-label={`${c.name}, photo ${i + 1}`}
              aria-label={`Open ${c.name}, photo ${i + 1}, larger`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${c.name}, photo ${i + 1}`} loading="lazy" decoding="async" width={787} height={1400} />
              <span className={s.photoNum}>{i + 1}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className={s.text}>
        <Field label="Bio" value={c.bio} />
        <Field label="Personality" value={c.personality} />
        <Field label="Voice" value={c.voice} />
        <Field label="Backstory" value={c.backstory} />

        {c.opening_messages.length > 0 && (
          <div className={s.field}>
            <h3 className={s.label}>Opening messages</h3>
            <ol className={s.bubbles}>
              {c.opening_messages.map((m, i) => (
                <li key={i} className={s.bubble}>
                  <span className={s.bubbleNum}>{i + 1}</span>
                  {m}
                </li>
              ))}
            </ol>
          </div>
        )}

        <details className={s.details}>
          <summary>Arc ({c.arc.length} stages)</summary>
          <ol className={s.arc}>
            {c.arc.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ol>
        </details>
        <details className={s.details}>
          <summary>Boundaries</summary>
          <p>{c.boundaries}</p>
        </details>
        <details className={s.details}>
          <summary>Memory style</summary>
          <p>{c.memory_style}</p>
        </details>
      </div>
    </>
  );
}

function Field({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className={s.field}>
      <h3 className={s.label}>{label}</h3>
      <p>{value}</p>
    </div>
  );
}
