"use client";

import { useEffect, useState } from "react";
import s from "./review.module.css";

/**
 * One lightbox for the whole review page. Photos are plain server-rendered buttons with `data-lb`
 * (the photo path) and `data-lb-label`; a single delegated click listener opens them larger.
 * Closes on any tap or on Escape.
 */
export function Lightbox() {
  const [open, setOpen] = useState<{ src: string; label: string } | null>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const btn = (e.target as Element | null)?.closest?.("[data-lb]") as HTMLElement | null;
      if (!btn) return;
      setOpen({ src: btn.dataset.lb ?? "", label: btn.dataset.lbLabel ?? "" });
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;
  return (
    <div className={s.lightbox} role="dialog" aria-modal="true" aria-label={open.label} onClick={() => setOpen(null)} data-testid="lightbox">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={open.src} alt={open.label} />
      <p className={s.lbLabel}>{open.label} · tap or press Esc to close</p>
    </div>
  );
}
