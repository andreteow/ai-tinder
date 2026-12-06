"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BackIcon, KeyIcon } from "@/components/Icons";
import { KEEP_NUDGE, keepLink, postJson, useUser } from "@/lib/client";

type Method = "copy" | "share" | "email";

/** "Keep your chats": her private link, to get back to her chats on another device. No account, no email service. */
export default function Keep() {
  const user = useUser();
  const [link, setLink] = useState("");
  const [source, setSource] = useState<"chats" | "nudge">("chats");
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLink(keepLink(user.id));
    setCanShare(typeof navigator.share === "function");
    setSource(new URLSearchParams(location.search).get("from") === "nudge" ? "nudge" : "chats");
    localStorage.setItem(KEEP_NUDGE, "1"); // she has found this screen; no need to nudge again
  }, [user]);

  const logged = (method: Method) => {
    if (user) postJson("/api/keep", { userId: user.id, method, source }).catch(() => undefined);
  };

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const el = document.getElementById("keep-link") as HTMLInputElement | null;
      el?.select();
      document.execCommand("copy");
    }
    setCopied(true);
    logged("copy");
    setTimeout(() => setCopied(false), 2500);
  }

  async function share() {
    try {
      await navigator.share({ title: "My private chats link", text: "My private link to my chats. Keep it to myself.", url: link });
      logged("share");
    } catch {
      // She closed the share sheet; nothing to do.
    }
  }

  const mailto = `mailto:?subject=${encodeURIComponent("My private link to my chats")}&body=${encodeURIComponent(
    `Open this link to get back to my chats on any phone or computer:\n\n${link}\n\nKeep it private: anyone with this link can read my chats.`,
  )}`;

  return (
    <main className="screen keep">
      <header className="chat-head plain">
        <Link href="/chats" className="icon-btn" aria-label="Back to chats">
          <BackIcon />
        </Link>
        <span className="chat-head-text">
          <span className="name">Keep your chats</span>
        </span>
      </header>

      <section className="memory-hero">
        <span className="keep-icon">
          <KeyIcon size={30} />
        </span>
        <h1 className="display small">Your private link</h1>
        <p className="muted">
          There&apos;s no account here, so this link is your way back. Open it on another phone or computer, or after clearing your browser, and
          your chats and everything they remember come right back.
        </p>
      </section>

      {link && (
        <div className="keep-card">
          <label className="field">
            <span>Your link</span>
            <input id="keep-link" readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
          </label>
          <button className="btn primary" onClick={copy}>
            {copied ? "Copied" : "Copy link"}
          </button>
          {canShare && (
            <button className="btn ghost" onClick={share}>
              Share…
            </button>
          )}
          <a className="btn ghost" href={mailto} onClick={() => logged("email")}>
            Email it to myself
          </a>
          <div className="notice">
            <strong>Keep it private.</strong> Anyone with this link can open and read your chats. Don&apos;t post it or send it to anyone
            else. Save it somewhere only you can see, like an email to yourself or your notes.
          </div>
        </div>
      )}
    </main>
  );
}
