"use client";

import { SEEKING_OPTIONS, type Seeking } from "@/lib/pronouns";

export const SEEKING_QUESTION = "Who would you like to meet?";

/** Three-way choice with nothing pre-selected. Used on the gate, the one-time prompt and the Discover control. */
export function SeekingChoice({
  value,
  onChange,
  label = SEEKING_QUESTION,
}: {
  value: Seeking | null | undefined;
  onChange: (v: Seeking) => void;
  label?: string;
}) {
  return (
    <fieldset className="seeking">
      <legend>{label}</legend>
      <div className="seeking-options" role="radiogroup" aria-label={label}>
        {SEEKING_OPTIONS.map((o) => (
          <label key={o.value} className={`seeking-option ${value === o.value ? "on" : ""}`}>
            <input type="radio" name="seeking" value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export const seekingShort = (s: Seeking) => (s === "men" ? "Men" : s === "women" ? "Women" : "Everyone");
