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

export function Portrait({
  id,
  name,
  photo,
  className,
  initialsSize = 64,
}: {
  id: string;
  name: string;
  photo: string;
  className?: string;
  initialsSize?: number;
}) {
  const [failed, setFailed] = useState(false);
  if (failed || !photo) {
    return (
      <div className={`portrait placeholder ${className ?? ""}`} style={placeholderStyle(id)} role="img" aria-label={`${name}, illustration`}>
        <span style={{ fontSize: initialsSize }}>{name.slice(0, 1)}</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={`portrait ${className ?? ""}`} src={photo} alt={`Portrait of ${name}`} onError={() => setFailed(true)} draggable={false} />
  );
}
