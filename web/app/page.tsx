"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DemoBadge } from "@/components/Chrome";
import { SeekingChoice } from "@/components/Seeking";
import { getLocalUser, newUserId, postJson, saveLocalUser } from "@/lib/client";
import type { Seeking } from "@/lib/pronouns";

/** Screen 1: the gate. 18+ confirmation, AI-fiction notice, first name, who she'd like to meet. */
export default function Gate() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [adult, setAdult] = useState(false);
  const [fiction, setFiction] = useState(false);
  const [name, setName] = useState("");
  const [seeking, setSeeking] = useState<Seeking | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (getLocalUser()) router.replace("/discover");
    else setReady(true);
  }, [router]);

  const canGo = adult && fiction && name.trim().length > 0 && seeking !== null && !busy;

  async function begin(e: React.FormEvent) {
    e.preventDefault();
    if (!canGo) return;
    setBusy(true);
    setError("");
    if (!seeking) return;
    const user = { id: newUserId(), firstName: name.trim().slice(0, 40), seeking };
    try {
      await postJson("/api/gate", { userId: user.id, firstName: user.firstName, adult, acceptedFiction: fiction, preference: seeking });
      saveLocalUser(user);
      sessionStorage.removeItem("towr.session");
      router.push("/discover");
    } catch {
      setError("Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  if (!ready) return <main className="screen gate" />;

  return (
    <main className="screen gate">
      <div className="gate-top">
        <DemoBadge />
      </div>
      <div className="gate-hero">
        <p className="eyebrow">a slow-burn romance app</p>
        <h1 className="display">
          The one who
          <br />
          <em>remembers</em>
        </h1>
        <p className="lede">Men and women written like the love interests in your favourite books. Tell them about your day. Next week, they&apos;ll ask how it went.</p>
      </div>

      <form className="gate-card" onSubmit={begin}>
        <div className="notice">
          <strong>Every character here is AI fiction.</strong> They are written characters powered by AI, not real people, and they will say so if you sincerely ask.
        </div>

        <label className="check">
          <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
          <span>I am 18 or older</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={fiction} onChange={(e) => setFiction(e.target.checked)} />
          <span>I understand every character is AI fiction</span>
        </label>

        <label className="field">
          <span>Your first name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="What should they call you?"
            autoComplete="given-name"
            maxLength={40}
          />
        </label>

        <SeekingChoice value={seeking} onChange={setSeeking} />

        {error && <p className="error">{error}</p>}
        <button className="btn primary" type="submit" disabled={!canGo}>
          {busy ? "One moment…" : "Begin"}
        </button>
        <p className="fineprint">No account needed. Romantic and flirty, never explicit.</p>
        <p className="fineprint">Been here before? Open your private link to get your chats back.</p>
      </form>
    </main>
  );
}
