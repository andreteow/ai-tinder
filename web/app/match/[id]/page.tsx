"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Portrait, placeholderStyle } from "@/components/Portrait";
import { getCharacters, useUser } from "@/lib/client";
import type { PublicCharacter } from "@/lib/types";

/** Screen 3: the match moment, then straight into chat where they text first. */
export default function MatchMoment() {
  const { id } = useParams<{ id: string }>();
  const user = useUser();
  const router = useRouter();
  const [c, setC] = useState<PublicCharacter | null>(null);

  useEffect(() => {
    getCharacters().then((all) => setC(all.find((x) => x.id === id) ?? null));
  }, [id]);

  useEffect(() => {
    if (!user || !c) return;
    const t = setTimeout(() => router.push(`/chat/${c.id}`), 3200);
    return () => clearTimeout(t);
  }, [user, c, router]);

  if (!c || !user) return <main className="screen match" />;

  return (
    <main className="screen match">
      <div className="match-glow" />
      <p className="eyebrow light">it&apos;s mutual</p>
      <h1 className="display light">
        {c.name} liked
        <br />
        you back
      </h1>
      <div className="match-pair">
        <div className="match-avatar you" style={placeholderStyle(user.id)}>
          <span>{user.firstName.slice(0, 1)}</span>
        </div>
        <div className="match-avatar them">
          <Portrait id={c.id} name={c.name} photo={c.photo} initialsSize={44} small />
        </div>
      </div>
      <p className="match-typing">
        <span className="dots">
          <i />
          <i />
          <i />
        </span>
        {c.name} is writing you something…
      </p>
      <button className="btn light" onClick={() => router.push(`/chat/${c.id}`)}>
        Open chat
      </button>
    </main>
  );
}
