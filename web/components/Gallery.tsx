"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushPhotoViews, notePhotoView } from "@/lib/client";
import type { PublicCharacter } from "@/lib/types";
import { CloseIcon, HeartIcon } from "./Icons";
import { Portrait } from "./Portrait";

/** Source photos are about 787x1400 (9:16). Sized <img> so the browser reserves space and decodes off the main thread. */
export const PHOTO_W = 787;
export const PHOTO_H = 1400;

export const photosOf = (c: Pick<PublicCharacter, "photo" | "photos">): string[] =>
  Array.isArray(c.photos) && c.photos.length ? c.photos : c.photo ? [c.photo] : [];

/**
 * The photos that can actually be shown: any that fail to load are dropped, so the gallery
 * skips them. When none are left the caller shows the gradient-with-initial placeholder.
 */
export function usePhotos(photos: string[]) {
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const visible = useMemo(() => photos.filter((p) => !failed.has(p)), [photos, failed]);
  const fail = useCallback((src: string) => setFailed((f) => (f.has(src) ? f : new Set(f).add(src))), []);
  return { visible, fail };
}

/** Warm the browser cache for a photo without showing it. If it fails, the gallery can skip it before she gets there. */
export function preload(src: string | undefined, onFail?: (src: string) => void) {
  if (!src || typeof window === "undefined") return;
  const img = new Image();
  img.decoding = "async";
  if (onFail) img.onerror = () => onFail(src);
  img.src = src;
}

/** Slim "stories" progress segments at the top of a card. */
export function Segments({ count, active }: { count: number; active: number }) {
  if (count < 2) return null;
  return (
    <div className="segments" aria-hidden="true">
      {Array.from({ length: count }, (_, k) => (
        <span key={k} className={k === active ? "on" : ""} />
      ))}
    </div>
  );
}

/** Flushes photo-view events when the page is hidden or the screen unmounts. */
export function usePhotoViewFlush(userId: string | undefined) {
  useEffect(() => {
    if (!userId) return;
    const onHide = () => {
      if (document.visibilityState === "hidden") flushPhotoViews(userId);
    };
    const onPageHide = () => flushPhotoViews(userId);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onPageHide);
      flushPhotoViews(userId);
    };
  }, [userId]);
}

function SheetPhoto({
  src,
  index,
  total,
  characterId,
  name,
  eager,
  onFail,
}: {
  src: string;
  index: number;
  total: number;
  characterId: string;
  name: string;
  eager?: boolean;
  onFail: (src: string) => void;
}) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          notePhotoView(characterId, index, total, "profile");
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [characterId, index, total]);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      className="sheet-gallery-photo"
      src={src}
      alt={`${name}, photo ${index + 1} of ${total}`}
      width={PHOTO_W}
      height={PHOTO_H}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      onError={() => onFail(src)}
    />
  );
}

/**
 * Full profile: every photo stacked, with the details and bio between them. Opened from a
 * Discover card (with a Like button) and from the chat header (without one).
 */
export function ProfileSheet({ c, onClose, onLike }: { c: PublicCharacter; onClose: () => void; onLike?: () => void }) {
  const { visible, fail } = usePhotos(photosOf(c));
  const total = visible.length;
  const photo = (k: number) =>
    visible[k] ? (
      <SheetPhoto key={visible[k]} src={visible[k]} index={k} total={total} characterId={c.id} name={c.name} eager={k === 0} onFail={fail} />
    ) : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={`${c.name}'s profile`} onClick={(e) => e.stopPropagation()} data-testid="profile-sheet">
        <div className="sheet-photo">
          {total ? photo(0) : <Portrait id={c.id} name={c.name} photo="" initialsSize={110} />}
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
        </div>
        {photo(1)}
        <div className="sheet-body">
          <p className="bio">{c.bio}</p>
        </div>
        {visible.slice(2).map((_, k) => photo(k + 2))}
        <div className={`sheet-foot ${onLike ? "with-like" : ""}`}>
          <p className="fineprint">AI character. A work of fiction.</p>
          {onLike && (
            <button className="btn primary" onClick={onLike}>
              <HeartIcon size={18} /> Like {c.name}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
