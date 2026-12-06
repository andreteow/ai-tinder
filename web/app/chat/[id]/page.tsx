"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { DemoBadge } from "@/components/Chrome";
import { BackIcon, BookmarkIcon, SendIcon } from "@/components/Icons";
import { ProfileSheet, usePhotoViewFlush } from "@/components/Gallery";
import { Portrait } from "@/components/Portrait";
import { KEEP_NUDGE, postJson, timeZone, useUser } from "@/lib/client";
import { pronouns } from "@/lib/pronouns";
import type { Message, PublicCharacter } from "@/lib/types";

type Bubble = Pick<Message, "id" | "sender" | "content" | "createdAt">;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const OPENER_TYPING_MS = 900;

/** Screen 5: chat. Text only, typing indicator, short realistic delay, streamed reply. */
export default function Chat() {
  const { id } = useParams<{ id: string }>();
  const user = useUser();
  const [c, setC] = useState<PublicCharacter | null>(null);
  const [messages, setMessages] = useState<Bubble[]>([]);
  const [typing, setTyping] = useState(false);
  const [streaming, setStreaming] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [nudge, setNudge] = useState(false);
  const [profile, setProfile] = useState(false);
  const opened = useRef(false);
  const endRef = useRef<HTMLDivElement>(null);
  const p = pronouns(c?.gender);
  usePhotoViewFlush(user?.id);

  const runStream = useCallback(
    async (body: Record<string, unknown>, delayMs: number) => {
      if (!user) return;
      setTyping(true);
      setError("");
      let buffer = "";
      let delayPassed = false;
      const delay = sleep(delayMs).then(() => {
        delayPassed = true;
        if (buffer) setStreaming(buffer);
      });
      try {
        const res = await fetch(`/api/chat/${id}/reply`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user.id, timeZone: timeZone(), ...body }),
        });
        if (res.status === 204) return;
        if (!res.ok || !res.body) throw new Error(String(res.status));
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          if (delayPassed) setStreaming(buffer);
        }
        await delay;
        const content = buffer.trim();
        if (content) {
          setMessages((m) => [...m, { id: `local-${Date.now()}`, sender: "character", content, createdAt: new Date().toISOString() }]);
        }
      } catch {
        setError("Message didn't go through. Try again?");
      } finally {
        setStreaming(null);
        setTyping(false);
      }
    },
    [id, user],
  );

  useEffect(() => {
    if (!user || opened.current) return;
    opened.current = true;
    postJson<{ character: PublicCharacter; messages: Message[]; pending: "opener" | "return" | null; fresh: string | null }>(
      `/api/chat/${id}/open`,
      { userId: user.id },
    )
      .then((d) => {
        setC(d.character);
        if (d.fresh) {
          // His pre-written first text is already here: a short typing beat, then show it.
          setMessages(d.messages.filter((m) => m.id !== d.fresh));
          setTyping(true);
          setTimeout(() => {
            setMessages(d.messages);
            setTyping(false);
          }, OPENER_TYPING_MS);
        } else setMessages(d.messages);
        if (d.pending) runStream({ mode: d.pending }, 1200);
      })
      .catch(() => setError("Couldn't open this chat."));
  }, [user, id, runStream]);

  // One-time nudge after her first real conversation: offer the private link to keep her chats.
  const said = messages.filter((m) => m.sender === "user").length;
  useEffect(() => {
    if (nudge || typing || said < 3 || localStorage.getItem(KEEP_NUDGE)) return;
    localStorage.setItem(KEEP_NUDGE, "1");
    setNudge(true);
  }, [said, typing, nudge]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, streaming, typing, nudge]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || typing) return;
    setInput("");
    setMessages((m) => [...m, { id: `local-${Date.now()}`, sender: "user", content: text, createdAt: new Date().toISOString() }]);
    // Feels human: a short beat before his words show. It runs alongside the request (see runStream),
    // so it only matters when the reply is fast and is never added on top of a slow one.
    await runStream({ text }, 500 + Math.min(text.length * 8, 700) + Math.random() * 400);
  }

  return (
    <main className="screen chat">
      <header className="chat-head">
        <Link href="/chats" className="icon-btn" aria-label="Back to chats">
          <BackIcon />
        </Link>
        {c ? (
          <>
            <button className="chat-head-who" onClick={() => setProfile(true)} aria-label={`See ${c.name}'s profile and photos`}>
              <Portrait id={c.id} name={c.name} photo={c.photo} className="avatar sm" initialsSize={18} small />
              <span className="chat-head-text">
                <span className="name">{c.name}</span>
                <span className="ai-label">AI character</span>
              </span>
            </button>
            <Link href={`/chat/${id}/memory`} className="memory-link" aria-label={`What ${c.name} remembers about you`}>
              <BookmarkIcon size={18} />
              <span>Memory</span>
            </Link>
          </>
        ) : (
          <div className="chat-head-text" />
        )}
      </header>
      <DemoBadge strip />

      <div className="thread" aria-live="polite">
        {c && (
          <p className="thread-note">
            You matched with {c.name}. {p.He}&apos;s an AI character, a work of fiction, and {p.he} remembers what you tell {p.him}. You can
            see and delete what {p.he} remembers any time.
          </p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.sender === "user" ? "me" : "him"}`}>
            {m.content}
          </div>
        ))}
        {typing && streaming === null && (
          <div className="bubble him typing" aria-label={`${c?.name ?? p.He} is typing`}>
            <span className="dots">
              <i />
              <i />
              <i />
            </span>
          </div>
        )}
        {streaming !== null && <div className="bubble him">{streaming}</div>}
        {error && <p className="error center">{error}</p>}
        {nudge && !typing && (
          <div className="keep-nudge" role="note">
            <p>
              <strong>Want to keep this?</strong> Get a private link so you can come back to {c?.name ?? p.him} on any device, even if you
              clear your browser.
            </p>
            <div className="row">
              <Link href="/keep?from=nudge" className="btn primary small">
                Keep my chats
              </Link>
              <button className="btn ghost small" onClick={() => setNudge(false)}>
                Not now
              </button>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form className="composer" onSubmit={send}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={c ? `Message ${c.name}` : "Message"}
          aria-label="Message"
          maxLength={2000}
          enterKeyHint="send"
        />
        <button type="submit" className="send" aria-label="Send" disabled={!input.trim() || typing}>
          <SendIcon size={20} />
        </button>
      </form>
      {profile && c && <ProfileSheet c={c} onClose={() => setProfile(false)} />}
    </main>
  );
}
