"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { BottomNav, TopBar } from "@/components/Chrome";
import { CloseIcon, HeartIcon, InfoIcon } from "@/components/Icons";
import { Portrait } from "@/components/Portrait";
import { clearPassed, getCharacters, getSwiped, postJson, setSwiped, useUser, whenSessionReady } from "@/lib/client";
import type { PublicCharacter } from "@/lib/types";

const THRESHOLD = 110;

/** Screen 2: Discover. Swipe cards (drag with touch or mouse, or use the buttons). */
export default function Discover() {
  const user = useUser();
  const router = useRouter();
  const [deck, setDeck] = useState<PublicCharacter[] | null>(null);
  const [profile, setProfile] = useState<PublicCharacter | null>(null);
  const [fly, setFly] = useState<"left" | "right" | null>(null);

  const load = useCallback(() => {
    getCharacters().then((all) => {
      const swiped = getSwiped();
      setDeck(all.filter((c) => !swiped[c.id]));
    });
  }, []);
  useEffect(() => {
    if (user) load();
  }, [user, load]);

  const decide = useCallback(
    async (c: PublicCharacter, dir: "left" | "right") => {
      if (!user) return;
      setFly(dir);
      setSwiped(c.id, dir);
      await whenSessionReady();
      const req = postJson<{ matched: boolean }>("/api/swipe", { userId: user.id, characterId: c.id, direction: dir }).catch(() => ({ matched: dir === "right" }));
      await new Promise((r) => setTimeout(r, 260));
      if (dir === "right") {
        await req;
        router.push(`/match/${c.id}`);
        return;
      }
      setFly(null);
      setDeck((d) => (d ? d.filter((x) => x.id !== c.id) : d));
    },
    [user, router],
  );

  const top = deck?.[0];
  const next = deck?.[1];

  return (
    <main className="screen with-nav">
      <TopBar />
      <section className="deck">
        {deck === null && <div className="deck-empty">Loading…</div>}
        {deck && deck.length === 0 && (
          <div className="deck-empty">
            <h2 className="display small">You&apos;ve met everyone</h2>
            <p>Your matches are waiting in Chats.</p>
            <div className="row">
              <button className="btn primary" onClick={() => router.push("/chats")}>
                Go to chats
              </button>
              <button
                className="btn ghost"
                onClick={() => {
                  clearPassed();
                  load();
                }}
              >
                See passed again
              </button>
            </div>
          </div>
        )}
        {next && <Card key={next.id} c={next} behind />}
        {top && (
          <Card key={top.id} c={top} fly={fly} onDecide={(dir) => decide(top, dir)} onOpen={() => setProfile(top)} />
        )}
      </section>

      {top && (
        <div className="actions">
          <button className="round pass" aria-label={`Pass on ${top.name}`} onClick={() => decide(top, "left")} disabled={!!fly}>
            <CloseIcon size={26} />
          </button>
          <button className="round info" aria-label={`Read ${top.name}'s profile`} onClick={() => setProfile(top)}>
            <InfoIcon size={20} />
          </button>
          <button className="round like" aria-label={`Like ${top.name}`} onClick={() => decide(top, "right")} disabled={!!fly}>
            <HeartIcon size={28} />
          </button>
        </div>
      )}

      {profile && (
        <ProfileSheet
          c={profile}
          onClose={() => setProfile(null)}
          onLike={() => {
            setProfile(null);
            decide(profile, "right");
          }}
        />
      )}
      <BottomNav />
    </main>
  );
}

function Card({
  c,
  behind,
  fly,
  onDecide,
  onOpen,
}: {
  c: PublicCharacter;
  behind?: boolean;
  fly?: "left" | "right" | null;
  onDecide?: (dir: "left" | "right") => void;
  onOpen?: () => void;
}) {
  const [dx, setDx] = useState(0);
  const [dy, setDy] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  function down(e: React.PointerEvent) {
    if (behind) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY, moved: false };
    setDragging(true);
  }
  function move(e: React.PointerEvent) {
    if (!start.current) return;
    const x = e.clientX - start.current.x;
    const y = e.clientY - start.current.y;
    if (Math.abs(x) + Math.abs(y) > 6) start.current.moved = true;
    setDx(x);
    setDy(y);
  }
  function up() {
    if (!start.current) return;
    const moved = start.current.moved;
    start.current = null;
    setDragging(false);
    if (Math.abs(dx) > THRESHOLD) {
      onDecide?.(dx > 0 ? "right" : "left");
      return;
    }
    setDx(0);
    setDy(0);
    if (!moved) onOpen?.();
  }

  const flyX = fly === "right" ? 600 : fly === "left" ? -600 : null;
  const x = flyX ?? dx;
  const y = flyX !== null ? dy - 40 : dy;
  const rot = x / 18;
  const like = Math.max(0, Math.min(1, x / THRESHOLD));
  const pass = Math.max(0, Math.min(1, -x / THRESHOLD));

  return (
    <article
      className={`card ${behind ? "behind" : ""} ${dragging ? "dragging" : ""}`}
      style={behind ? undefined : { transform: `translate(${x}px, ${y}px) rotate(${rot}deg)` }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      aria-label={`${c.name}, ${c.age}. ${c.hook}`}
      data-testid={behind ? undefined : "top-card"}
    >
      <Portrait id={c.id} name={c.name} photo={c.photo} className="card-photo" initialsSize={120} />
      <div className="stamp yes" style={{ opacity: like }}>
        Yes
      </div>
      <div className="stamp no" style={{ opacity: pass }}>
        Not now
      </div>
      <div className="card-info">
        <h2>
          <span className="name">{c.name}</span> <span className="age">{c.age}</span>
        </h2>
        <p className="meta">
          {c.occupation} · {c.location}
        </p>
        <p className="hook">“{c.hook}”</p>
        <ul className="tags">
          {c.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function ProfileSheet({ c, onClose, onLike }: { c: PublicCharacter; onClose: () => void; onLike: () => void }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={`${c.name}'s profile`} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-photo">
          <Portrait id={c.id} name={c.name} photo={c.photo} initialsSize={110} />
          <button className="round small close" aria-label="Close profile" onClick={onClose}>
            <CloseIcon size={18} />
          </button>
        </div>
        <div className="sheet-body">
          <h2 className="display small">
            {c.name}, {c.age}
          </h2>
          <p className="meta">
            {c.occupation} · {c.location}
          </p>
          <ul className="tags light">
            {c.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
            <li className="trope">{c.trope}</li>
          </ul>
          <p className="bio">{c.bio}</p>
          <p className="fineprint">AI character. A work of fiction.</p>
          <button className="btn primary" onClick={onLike}>
            <HeartIcon size={18} /> Like {c.name}
          </button>
        </div>
      </div>
    </div>
  );
}
