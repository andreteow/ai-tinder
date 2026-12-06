"use client";

import { useState } from "react";

function hash(s: string) {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** Warm two-tone gradient with initials, used when a portrait is missing. */
export function placeholderStyle(id: string): React.CSSProperties {
  const h = hash(id);
  const hue1 = 330 + (h % 50); // rose to wine to amber
  const hue2 = (hue1 + 25 + ((h >> 3) % 30)) % 360;
  return {
    background: `radial-gradient(120% 90% at 20% 10%, hsl(${hue2} 70% 82%) 0%, transparent 55%), linear-gradient(160deg, hsl(${hue1 % 360} 42% 46%) 0%, hsl(${(hue1 + 340) % 360} 45% 24%) 100%)`,
  };
}

/** The 240x240 avatar made by `npm run thumbs` from the main photo (scripts/make-thumbs.mjs). */
export const thumbOf = (id: string) => `/characters/${id}/thumb.jpg`;

/**
 * A character's picture. `small` (avatars in chats, chat header, memory, match) loads the square
 * thumbnail, falling back to the full photo if it fails; if that fails too, the gradient with the initial.
 */
export function Portrait({
  id,
  name,
  photo,
  className,
  initialsSize = 64,
  small,
}: {
  id: string;
  name: string;
  photo: string;
  className?: string;
  initialsSize?: number;
  small?: boolean;
}) {
  const sources = [small && photo ? thumbOf(id) : "", photo].filter(Boolean);
  const [failures, setFailures] = useState(0);
  const src = sources[failures];
  if (!src) {
    return (
      <div className={`portrait placeholder ${className ?? ""}`} style={placeholderStyle(id)} role="img" aria-label={`${name}, illustration`}>
        <span style={{ fontSize: initialsSize }}>{name.slice(0, 1)}</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={src}
      className={`portrait ${className ?? ""}`}
      src={src}
      alt={`Portrait of ${name}`}
      decoding="async"
      onError={() => setFailures((n) => n + 1)}
      draggable={false}
    />
  );
}
