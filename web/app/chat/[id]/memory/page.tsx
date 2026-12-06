"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DemoBadge } from "@/components/Chrome";
import { BackIcon, TrashIcon } from "@/components/Icons";
import { Portrait } from "@/components/Portrait";
import { getCharacters, postJson, useUser } from "@/lib/client";
import { pronouns } from "@/lib/pronouns";
import type { Fact, FactCategory, PublicCharacter } from "@/lib/types";

const LABELS: Record<FactCategory, string> = {
  identity: "About you",
  work: "Your work",
  people: "People in your life",
  plans: "Plans and dates",
  worries: "On your mind",
  preferences: "Things you love (and don't)",
  about_him: "What you've said about him", // replaced per character below
  other: "Other things",
};
const ORDER: FactCategory[] = ["identity", "work", "people", "plans", "worries", "preferences", "about_him", "other"];

/** Screen 6: "What he/she remembers about you". Facts in plain words, each deletable. */
export default function Memory() {
  const { id } = useParams<{ id: string }>();
  const user = useUser();
  const [c, setC] = useState<PublicCharacter | null>(null);
  const [facts, setFacts] = useState<Fact[] | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getCharacters().then((all) => setC(all.find((x) => x.id === id) ?? null));
  }, [id]);

  useEffect(() => {
    if (!user) return;
    fetch(`/api/memory/${id}`, { headers: { "x-user-id": user.id } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => setFacts(d.facts))
      .catch(() => {
        setFacts([]);
        setError("Couldn't load this right now.");
      });
  }, [user, id]);

  async function forget(f: Fact) {
    if (!user) return;
    setRemoving(f.id);
    try {
      await postJson(`/api/memory/${id}`, { userId: user.id, factId: f.id }, "DELETE");
      setFacts((xs) => xs?.filter((x) => x.id !== f.id) ?? null);
    } catch {
      setError("Couldn't delete that. Try again?");
    } finally {
      setRemoving(null);
    }
  }

  const p = pronouns(c?.gender);
  const name = c?.name ?? p.He;
  const label = (cat: FactCategory) => (cat === "about_him" ? `What you've said about ${p.him}` : LABELS[cat]);
  const groups = ORDER.map((cat) => ({ cat, items: (facts ?? []).filter((f) => f.category === cat) })).filter((g) => g.items.length);

  return (
    <main className="screen memory">
      <header className="chat-head plain">
        <Link href={`/chat/${id}`} className="icon-btn" aria-label="Back to chat">
          <BackIcon />
        </Link>
        <span className="chat-head-text">
          <span className="name">Memory</span>
        </span>
        <DemoBadge />
      </header>

      <section className="memory-hero">
        {c && <Portrait id={c.id} name={c.name} photo={c.photo} className="avatar lg" initialsSize={34} small />}
        <h1 className="display small">What {name} remembers about you</h1>
        <p className="muted">
          {p.He} picked these up from your chats and may bring them up later. Delete anything you&apos;d rather {p.he} forgot. It&apos;s gone for
          good.
        </p>
      </section>

      {facts === null && <p className="muted pad">Loading…</p>}
      {facts && facts.length === 0 && !error && (
        <div className="empty">
          <p>Nothing yet. Tell {name} about your day, your plans, the people you love. {p.He}&apos;ll remember.</p>
        </div>
      )}
      {error && <p className="error center">{error}</p>}

      {groups.map((g) => (
        <section key={g.cat} className="fact-group">
          <h2>{label(g.cat)}</h2>
          <ul>
            {g.items.map((f) => (
              <li key={f.id} className={`fact ${removing === f.id ? "removing" : ""}`}>
                <div>
                  <p>{f.text}</p>
                  <span className="when">
                    Learned{" "}
                    {new Date(f.learnedAt).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                  </span>
                </div>
                <button className="icon-btn danger" aria-label={`Forget: ${f.text}`} onClick={() => forget(f)} disabled={removing === f.id}>
                  <TrashIcon size={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
