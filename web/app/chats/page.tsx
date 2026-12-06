"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BottomNav, TopBar } from "@/components/Chrome";
import { KeyIcon } from "@/components/Icons";
import { Portrait } from "@/components/Portrait";
import { relativeTime, useUser } from "@/lib/client";
import { pronouns } from "@/lib/pronouns";
import type { Message, PublicCharacter } from "@/lib/types";

interface Row {
  character: PublicCharacter;
  lastMessage: Message | null;
  matchedAt: string;
}

/** Screen 4: chats list. */
export default function Chats() {
  const user = useUser();
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    if (!user) return;
    fetch("/api/matches", { headers: { "x-user-id": user.id } })
      .then((r) => r.json())
      .then((d) => setRows(d.matches ?? []))
      .catch(() => setRows([]));
  }, [user]);

  return (
    <main className="screen with-nav">
      <TopBar />
      <h1 className="display small page-title">Chats</h1>
      {rows === null && <p className="muted pad">Loading…</p>}
      {rows && rows.length === 0 && (
        <div className="empty">
          <p>No one yet. Swipe right on someone who catches your eye. They&apos;ll text first.</p>
          <Link className="btn primary" href="/discover">
            Discover
          </Link>
        </div>
      )}
      {rows && rows.length > 0 && (
        <Link href="/keep" className="keep-row">
          <KeyIcon size={20} />
          <span>
            <strong>Keep your chats</strong>
            <small>Get a private link to come back on any device</small>
          </span>
        </Link>
      )}
      <ul className="chat-list">
        {rows?.map((r) => (
          <li key={r.character.id}>
            <Link href={`/chat/${r.character.id}`} className="chat-row">
              <Portrait id={r.character.id} name={r.character.name} photo={r.character.photo} className="avatar md" initialsSize={22} small />
              <div className="chat-row-text">
                <div className="chat-row-top">
                  <span className="name">{r.character.name}</span>
                  <span className="time">{relativeTime(r.lastMessage?.createdAt ?? r.matchedAt)}</span>
                </div>
                <p className={`preview ${r.lastMessage?.sender === "character" ? "his" : ""}`}>
                  {r.lastMessage
                    ? `${r.lastMessage.sender === "user" ? "You: " : ""}${r.lastMessage.content}`
                    : `New match. ${pronouns(r.character.gender).He}'s about to text you.`}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <BottomNav />
    </main>
  );
}
