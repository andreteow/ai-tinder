"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { KeyIcon } from "@/components/Icons";
import { getLocalUser, postJson, saveLocalUser, setSwipedAll } from "@/lib/client";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type State =
  | { step: "checking" }
  | { step: "confirm"; id: string; firstName: string; currentName: string }
  | { step: "error"; message: string; retryId?: string };

const matchesOf = (id: string) =>
  fetch("/api/matches", { headers: { "x-user-id": id } })
    .then((r) => (r.ok ? r.json() : { matches: [] }))
    .then((d) => (d.matches ?? []) as { character: { id: string } }[]);

/**
 * Opening her private link (/restore#<id>). The id is read from the fragment in the browser,
 * removed from the address bar straight away, checked with the server, then stored.
 */
export default function Restore() {
  const router = useRouter();
  const [state, setState] = useState<State>({ step: "checking" });
  const started = useRef(false);
  /** Each link gets a number; a check whose link has been replaced by a newer paste stops quietly. */
  const seq = useRef(0);

  const finish = useCallback(
    async (id: string, firstName: string) => {
      const matches = await matchesOf(id);
      // Identity only: who she'd like to meet is asked again once, on Discover, on this device.
      saveLocalUser({ id, firstName });
      setSwipedAll(matches.map((m) => m.character.id));
      sessionStorage.removeItem("towr.session"); // next page re-syncs and logs a session start
      await postJson("/api/restore", { userId: id, restored: true }).catch(() => undefined);
      router.replace("/chats");
    },
    [router],
  );

  const check = useCallback(
    async (id: string) => {
      const mine = ++seq.current;
      const current = () => mine === seq.current;
      setState({ step: "checking" });
      let firstName: string;
      try {
        const res = await fetch("/api/restore", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: id }) });
        if (!current()) return;
        if (res.status === 404) return setState({ step: "error", message: "We couldn't find any chats for this link. Check you copied all of it." });
        if (!res.ok) throw new Error(String(res.status));
        firstName = (await res.json()).firstName;
      } catch {
        if (current()) setState({ step: "error", message: "Couldn't reach the app just now.", retryId: id });
        return;
      }
      if (!current()) return;
      const local = getLocalUser();
      if (local?.id === id) return router.replace("/chats"); // already this browser's chats
      if (local && (await matchesOf(local.id)).length > 0) {
        if (current()) setState({ step: "confirm", id, firstName, currentName: local.firstName });
        return;
      }
      if (current()) await finish(id, firstName);
    },
    [finish, router],
  );

  /** Reads the id from the address bar, removes it straight away, then checks it. */
  const consume = useCallback(() => {
    let id = "";
    try {
      id = decodeURIComponent(location.hash.slice(1)).trim();
    } catch {
      id = "";
    }
    history.replaceState(null, "", location.pathname); // don't leave the key in the address bar
    if (!UUID.test(id)) {
      seq.current++; // a bad paste cancels any check still in flight
      setState({ step: "error", message: "This link looks incomplete. Try copying the whole link again." });
    } else check(id);
  }, [check]);

  useEffect(() => {
    if (!started.current) {
      started.current = true;
      consume();
    }
    // A second link pasted while this page is open only changes the #fragment (no reload): handle it too.
    const onHash = () => {
      if (location.hash.length > 1) consume();
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [consume]);

  return (
    <main className="screen keep">
      <section className="memory-hero restore">
        <span className="keep-icon">
          <KeyIcon size={30} />
        </span>
        {state.step === "checking" && (
          <>
            <h1 className="display small">Finding your chats…</h1>
            <p className="muted">One moment.</p>
          </>
        )}
        {state.step === "error" && (
          <>
            <h1 className="display small">That didn&apos;t work</h1>
            <p className="muted">{state.message}</p>
            {state.retryId && (
              <button className="btn primary" onClick={() => check(state.retryId!)}>
                Try again
              </button>
            )}
            <button className="btn ghost" onClick={() => router.replace(getLocalUser() ? "/chats" : "/")}>
              Go to the app
            </button>
          </>
        )}
        {state.step === "confirm" && (
          <>
            <h1 className="display small">Switch to your link&apos;s chats?</h1>
            <p className="muted">
              This browser already has chats as {state.currentName}. If you switch, it will show the chats from your link instead, and the
              ones here now will only come back with their own private link. To keep them too, save their link from Chats first, then open
              your link again.
            </p>
            <button className="btn primary" onClick={() => finish(state.id, state.firstName)}>
              Switch to my link&apos;s chats
            </button>
            <button className="btn ghost" onClick={() => router.replace("/chats")}>
              Keep this browser&apos;s chats
            </button>
          </>
        )}
      </section>
    </main>
  );
}
