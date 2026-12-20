"use client";

import Link from "next/link";
import { type ReactNode, startTransition, useActionState, useState } from "react";
import { type FormState, signInAction, signUpAction } from "@/lib/forum/actions";
import { Honeypot } from "./fields";
import { PasswordField } from "./password-field";
import { TextPlate } from "./text-plate";

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="fm-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

export function AuthForm({ mode, next, notice }: { mode: "login" | "signup"; next: string; notice?: ReactNode }) {
  const signup = mode === "signup";
  const [state, action, pending] = useActionState<FormState, FormData>(signup ? signUpAction : signInAction, undefined);
  const [username, setUsername] = useState("");
  const q = next !== "/forum" ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <div className="fm-auth">
      <div className="fm-auth-side">
        <h1>{signup ? "Join the forum" : "Welcome back"}</h1>
        <p>{signup ? "Find out who else has the fault you are chasing, and what fixed it." : "See who replied, and what worked on their car."}</p>
        {signup && <div className="fm-auth-plate" aria-hidden><TextPlate text={username.trim() || "Username"} /><small>How other members see you</small></div>}
      </div>
      <div className="fm-auth-main">
        {notice}
        {state?.message ? (
          <div className="fm-form" role="status">
            <p className="fm-ok">{state.message}</p>
            <Link href={`/login${q}`} className="btn plate-btn big">Log in</Link>
          </div>
        ) : (
          <form action={action} className="fm-form" noValidate
            // Sent by hand so a mistake does not wipe what was typed, which React does after a form action.
            onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }}>
            <input type="hidden" name="next" value={next} />
            <Honeypot />
            {signup && (
              <>
                <Field label="Username"><input name="displayName" required maxLength={24} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" /></Field>
                <div className="fm-two">
                  <Field label="Full name"><input name="fullName" required maxLength={80} autoComplete="name" /></Field>
                  <Field label="Phone number"><input name="phone" type="tel" required maxLength={25} autoComplete="tel" /></Field>
                </div>
              </>
            )}
            <Field label="Email" hint={signup ? "Your full name, phone and email stay private." : undefined}><input name="email" type="email" required maxLength={254} autoComplete="email" /></Field>
            {signup ? (
              <div className="fm-two">
                <PasswordField signup />
                <PasswordField signup label="Confirm password" name="confirmPassword" />
              </div>
            ) : <PasswordField />}
            {signup && (
              <label className="fm-check">
                <input type="checkbox" name="agree" required />
                <span>I agree to the <Link href="/terms" target="_blank">terms</Link>, <Link href="/community-rules" target="_blank">community rules</Link> and <Link href="/privacy" target="_blank">privacy notice</Link>.</span>
              </label>
            )}
            {state?.error && <p className="field-error" role="alert">{state.error}</p>}
            <button type="submit" className="btn plate-btn big" disabled={pending}>{pending ? "Please wait" : signup ? "Create account" : "Log in"}</button>
            <p className="fm-alt">{signup ? <>Already a member? <Link href={`/login${q}`}>Log in</Link></> : <>New here? <Link href={`/signup${q}`}>Create an account</Link></>}</p>
          </form>
        )}
      </div>
    </div>
  );
}
