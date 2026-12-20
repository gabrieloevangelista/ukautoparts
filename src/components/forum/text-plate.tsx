import type { CSSProperties } from "react";

/** A yellow number plate with any text on it: a car's chassis code, or the username being chosen at sign-up. */
export function TextPlate({ text }: { text: string }) {
  return (
    <span className="fm-plate" style={{ "--len": Math.max(text.length, 3) } as CSSProperties}>
      <i aria-hidden>UK</i><b>{text}</b>
    </span>
  );
}
