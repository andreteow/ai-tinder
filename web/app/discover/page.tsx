"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BottomNav, TopBar } from "@/components/Chrome";
import { PHOTO_H, PHOTO_W, ProfileSheet, Segments, photosOf, preload, usePhotoViewFlush, usePhotos } from "@/components/Gallery";
import { CloseIcon, HeartIcon, InfoIcon } from "@/components/Icons";
import { Portrait } from "@/components/Portrait";
import { SEEKING_QUESTION, SeekingChoice, seekingShort } from "@/components/Seeking";
import {
  clearPassed,
  countPassed,
  flushPhotoViews,
  getCharacters,
  getSwiped,
  notePhotoView,
  orderFor,
  postJson,
  saveSeeking,
  setSwiped,
  useUser,
  whenSessionReady,
  type LocalUser,
} from "@/lib/client";
import { matchesSeeking, type Seeking } from "@/lib/pronouns";
import type { PublicCharacter } from "@/lib/types";

const THRESHOLD = 110;

/**
 * Screen 2: Discover. Swipe cards (drag with touch or mouse, or use the buttons). Tap the left or
 * right half of the photo to step through photos; tap the name area for the full profile.
 * Shows only the people she said she'd like to meet, in her own stable shuffled order.
 */
export default function Discover() {
  const initial = useUser();
  const router = useRouter();
  const [me, setMe] = useState<LocalUser | null>(null);
  const [all, setAll] = useState<PublicCharacter[] | null>(null);
  const [deck, setDeck] = useState<PublicCharacter[] | null>(null);
  const [profile, setProfile] = useState<PublicCharacter | null>(null);
  const [fly, setFly] = useState<"left" | "right" | null>(null);
  const [prefOpen, setPrefOpen] = useState(false);

  useEffect(() => {
    if (initial) setMe(initial);
  }, [initial]);
  useEffect(() => {
    getCharacters().then(setAll);
  }, []);
  usePhotoViewFlush(me?.id);

  const seeking = me?.seeking;
  const inScope = useMemo(
    () => (all && me && seeking ? orderFor(me.id, all).filter((c) => matchesSeeking(c.gender, seeking)) : null),
    [all, me, seeking],
  );

  const load = useCallback(() => {
    if (!inScope) return;
    const swiped = getSwiped();
    setDeck(inScope.filter((c) => !swiped[c.id]));
  }, [inScope]);
  useEffect(() => {
    load();
  }, [load]);

  const choose = useCallback(
    (s: Seeking, source: "discover" | "prompt") => {
      if (!me) return;
      setMe(saveSeeking(me, s, source));
      setPrefOpen(false);
    },
    [me],
  );

  const decide = useCallback(
    async (c: PublicCharacter, dir: "left" | "right") => {
      if (!me) return;
      setFly(dir);
      setSwiped(c.id, dir);
      flushPhotoViews(me.id, c.id);
      await whenSessionReady();
      const req = postJson<{ matched: boolean }>("/api/swipe", { userId: me.id, characterId: c.id, direction: dir }).catch(() => ({ matched: dir === "right" }));
      await new Promise((r) => setTimeout(r, 260));
      if (dir === "right") {
        await req;
        router.push(`/match/${c.id}`);
        return;
      }
      setFly(null);
      setDeck((d) => (d ? d.filter((x) => x.id !== c.id) : d));
    },
    [me, router],
  );

  const top = deck?.[0];
  const next = deck?.[1];
  // Warm the cache for the card after next too, so a quick pass never shows an empty card.
  useEffect(() => {
    const after = deck?.[2];
    if (after) preload(photosOf(after)[0]);
  }, [deck]);

  const scopeIds = useMemo(() => new Set((inScope ?? []).map((c) => c.id)), [inScope]);
  const passed = deck && deck.length === 0 ? countPassed(scopeIds) : 0;
  const needsPref = !!me && !seeking;

  return (
    <main className="screen with-nav">
      <TopBar
        action={
          seeking ? (
            <button className="pref-pill" onClick={() => setPrefOpen(true)} aria-label={`Showing ${seekingShort(seeking).toLowerCase()}. Change who you'd like to meet`}>
              {seekingShort(seeking)} <span aria-hidden="true">▾</span>
            </button>
          ) : null
        }
      />
      <section className="deck">
        {(deck === null || needsPref) && <div className="deck-empty">{needsPref ? "" : "Loading…"}</div>}
        {deck && !needsPref && deck.length === 0 && (
          <div className="deck-empty end-card" data-testid="end-card">
            <h2 className="display small">You&apos;ve met everyone</h2>
            <p>
              {inScope && inScope.length === 0
                ? "No one here matches that choice yet."
                : "That's everyone for now. Your matches are waiting in Chats."}
            </p>
            <div className="row">
              <button className="btn primary" onClick={() => router.push("/chats")}>
                Go to chats
              </button>
              {passed > 0 && (
                <button
                  className="btn ghost"
                  onClick={() => {
                    clearPassed(scopeIds);
                    load();
                  }}
                >
                  See the {passed === 1 ? "one" : passed} you passed on
                </button>
              )}
            </div>
            <button className="link-btn" onClick={() => setPrefOpen(true)}>
              Change who you&apos;d like to meet
            </button>
          </div>
        )}
        {!needsPref && next && <Card key={next.id} c={next} behind />}
        {!needsPref && top && (
          <Card key={top.id} c={top} fly={fly} onDecide={(dir) => decide(top, dir)} onOpen={() => setProfile(top)} />
        )}
      </section>

      {!needsPref && top && (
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

      {(needsPref || prefOpen) && (
        <PreferenceSheet
          firstTime={needsPref}
          value={seeking ?? null}
          onChoose={(s) => choose(s, needsPref ? "prompt" : "discover")}
          onClose={needsPref ? undefined : () => setPrefOpen(false)}
        />
      )}
      <BottomNav />
    </main>
  );
}

/** The small control on Discover, and the one-time question for anyone who has not answered yet. */
function PreferenceSheet({
  firstTime,
  value,
  onChoose,
  onClose,
}: {
  firstTime: boolean;
  value: Seeking | null;
  onChoose: (s: Seeking) => void;
  onClose?: () => void;
}) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet pref-sheet" role="dialog" aria-label={SEEKING_QUESTION} onClick={(e) => e.stopPropagation()} data-testid="pref-sheet">
        {onClose && (
          <button className="round small close" aria-label="Close" onClick={onClose}>
            <CloseIcon size={18} />
          </button>
        )}
        <h2 className="display small">{SEEKING_QUESTION}</h2>
        <p className="muted">
          {firstTime
            ? "There are new people here now, men and women. Tell us who you'd like to see. You can change this any time from the top of Discover."
            : "Discover will only show who you pick. Your chats stay as they are."}
        </p>
        <SeekingChoice value={value} onChange={onChoose} label="Show me" />
      </div>
    </div>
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
  const infoRef = useRef<HTMLHeadingElement>(null);

  const { visible, fail } = usePhotos(photosOf(c));
  const [idx, setIdx] = useState(0);
  const i = Math.min(idx, Math.max(0, visible.length - 1));
  const src = visible[i];

  // Lazy: only the photo on screen is in the page; the next one is fetched in the background.
  useEffect(() => {
    if (behind) return;
    preload(visible[i + 1], fail);
    if (i > 0) notePhotoView(c.id, i, visible.length, "card");
  }, [behind, c.id, i, visible, fail]);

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
  function up(e: React.PointerEvent, cancelled = false) {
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
    if (moved || cancelled) return;
    // A tap, not a drag: the name area opens the profile; the left/right half of the photo steps through photos.
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const infoTop = infoRef.current?.getBoundingClientRect().top ?? rect.bottom;
    if (e.clientY >= infoTop - 12) onOpen?.();
    else if (e.clientX - rect.left < rect.width / 2) setIdx(Math.max(0, i - 1));
    else setIdx(Math.min(visible.length - 1, i + 1));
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
      onPointerUp={(e) => up(e)}
      onPointerCancel={(e) => up(e, true)}
      aria-label={`${c.name}, ${c.age}. ${c.hook}`}
      data-testid={behind ? undefined : "top-card"}
      data-photo-index={i}
      data-photo-count={visible.length}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          className="portrait card-photo"
          src={src}
          alt={`${c.name}, photo ${i + 1} of ${visible.length}`}
          width={PHOTO_W}
          height={PHOTO_H}
          decoding="async"
          fetchPriority={behind ? "auto" : "high"}
          draggable={false}
          onError={() => fail(src)}
        />
      ) : (
        <Portrait id={c.id} name={c.name} photo="" className="card-photo" initialsSize={120} />
      )}
      <Segments count={visible.length} active={i} />
      <div className="stamp yes" style={{ opacity: like }}>
        Yes
      </div>
      <div className="stamp no" style={{ opacity: pass }}>
        Not now
      </div>
      <div className="card-info">
        <h2 ref={infoRef}>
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
