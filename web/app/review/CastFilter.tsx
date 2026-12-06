"use client";

import { createContext, useContext, useMemo, useState } from "react";
import s from "./review.module.css";

export type CastEntry = { id: string; name: string; n: number; gender: "man" | "woman" };
type Show = "all" | "man" | "woman";

const Visible = createContext<(e: { name: string; n: number; gender: string }) => boolean>(() => true);

const anchor = (id: string) => `c-${id}`;

/** Sticky All / Men / Women filter, name search and jump list for the review page. Holds only names and numbers. */
export function CastFilter({ entries, children }: { entries: CastEntry[]; children: React.ReactNode }) {
  const [show, setShow] = useState<Show>("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (e: { name: string; n: number; gender: string }) =>
      (show === "all" || e.gender === show) && (!q || e.name.toLowerCase().includes(q) || String(e.n) === q);
  }, [show, query]);

  const shown = entries.filter(visible).length;
  const count = (g: Show) => (g === "all" ? entries.length : entries.filter((e) => e.gender === g).length);

  function jump(id: string) {
    if (!id) return;
    setShow("all");
    setQuery("");
    // Wait for the section to be un-hidden before scrolling to it.
    requestAnimationFrame(() => document.getElementById(anchor(id))?.scrollIntoView({ block: "start" }));
  }

  return (
    <>
      <div className={s.bar} data-testid="review-bar">
        <div className={s.segs} role="group" aria-label="Show">
          {(["all", "man", "woman"] as const).map((g) => (
            <button
              key={g}
              type="button"
              className={s.seg}
              aria-pressed={show === g}
              onClick={() => setShow(g)}
              data-testid={`filter-${g}`}
            >
              {g === "all" ? "All" : g === "man" ? "Men" : "Women"} <span className={s.segCount}>{count(g)}</span>
            </button>
          ))}
        </div>
        <input
          className={s.search}
          type="search"
          placeholder="Search by name"
          aria-label="Search by name or number"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          data-testid="review-search"
        />
        <select
          className={s.jump}
          aria-label="Jump to a character"
          value=""
          onChange={(e) => jump(e.target.value)}
          data-testid="review-jump"
        >
          <option value="">Jump to…</option>
          {entries.map((e) => (
            <option key={e.id} value={e.id}>
              {e.n}. {e.name}
            </option>
          ))}
        </select>
        <span className={s.shown} aria-live="polite" data-testid="review-shown">
          {shown === entries.length ? "" : `Showing ${shown}`}
        </span>
      </div>
      {shown === 0 && <p className={s.none}>No one matches that.</p>}
      <Visible.Provider value={visible}>{children}</Visible.Provider>
    </>
  );
}

/** One character's section; hidden (not unmounted) when the filter or search excludes it. */
export function FilterSection({
  id,
  name,
  n,
  gender,
  className,
  children,
}: {
  id: string;
  name: string;
  n: number;
  gender: string;
  className?: string;
  children: React.ReactNode;
}) {
  const visible = useContext(Visible);
  return (
    <section
      id={anchor(id)}
      className={className}
      hidden={!visible({ name, n, gender })}
      data-testid="review-character"
      data-gender={gender}
      data-name={name}
      aria-label={`${n}. ${name}`}
    >
      {children}
    </section>
  );
}
