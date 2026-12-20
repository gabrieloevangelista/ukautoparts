"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";

/** Password box with an eye button that shows or hides what was typed. */
export function PasswordField({ label = "Password", name = "password", signup = false }: { label?: string; name?: string; signup?: boolean }) {
  const [shown, setShown] = useState(false);
  const id = useId();
  return (
    <div className="fm-field">
      <label htmlFor={id}>{label}</label>
      <div className="fm-pass">
        <input id={id} name={name} type={shown ? "text" : "password"} required minLength={signup ? 10 : 1} maxLength={72}
          autoComplete={signup ? "new-password" : "current-password"} autoCapitalize="none" spellCheck={false} aria-describedby={signup && name === "password" ? `${id}-help` : undefined} />
        <button type="button" className="fm-eye" onClick={() => setShown(!shown)} aria-pressed={shown} aria-label={shown ? "Hide password" : "Show password"}>
          {shown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </button>
      </div>
      {signup && name === "password" && <small id={`${id}-help`}>At least 10 characters.</small>}
    </div>
  );
}
