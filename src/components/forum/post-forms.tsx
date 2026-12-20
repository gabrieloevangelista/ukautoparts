"use client";

import { useActionState } from "react";
import { addCommentAction, createThreadAction, type FormState, reportAction } from "@/lib/forum/actions";
import { LIMITS, REPORT_REASONS } from "@/lib/forum/content";
import { Honeypot } from "./fields";

export function ThreadForm({ modelId }: { modelId: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createThreadAction.bind(null, modelId), undefined);
  const v = state?.values ?? {};
  return (
    <form action={action} className="fm-form" noValidate>
      <Honeypot />
      <label>Title
        <input name="title" required minLength={LIMITS.title.min} maxLength={LIMITS.title.max} defaultValue={v.title} placeholder="For example: Whining noise from the front at 40 mph" />
      </label>
      <label>What is happening?
        <textarea name="body" required rows={8} minLength={LIMITS.thread.min} maxLength={LIMITS.thread.max} defaultValue={v.body}
          placeholder="Year, engine, mileage, when it happens, what you have tried." />
        <small>No links, email addresses or phone numbers. What you write is your own experience and opinion, not professional advice.</small>
      </label>
      {state?.error && <p className="field-error" role="alert">{state.error}</p>}
      <button type="submit" className="btn plate-btn big" disabled={pending}>{pending ? "Posting…" : "Post thread"}</button>
    </form>
  );
}

export function CommentForm({ modelId, param, admin }: { modelId: string; param: string; admin: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addCommentAction.bind(null, modelId, param), undefined);
  const v = state?.values ?? {};
  return (
    <form action={action} className="fm-form fm-comment-form" noValidate>
      <Honeypot />
      <label>{admin ? "Reply as the shop" : "Add a comment"}
        <textarea name="body" required rows={4} minLength={LIMITS.comment.min} maxLength={LIMITS.comment.max} defaultValue={v.body}
          placeholder="Do you have the same problem? Say what car, and what you found." />
      </label>
      {state?.error && <p className="field-error" role="alert">{state.error}</p>}
      {state?.message && <p className="fm-ok" role="status">{state.message}</p>}
      <button type="submit" className="btn dark" disabled={pending}>{pending ? "Posting…" : "Post comment"}</button>
    </form>
  );
}

export function ReportForm({ kind, refId, path, signedIn }: { kind: string; refId: string; path: string; signedIn: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(reportAction, undefined);
  const v = state?.values ?? {};
  if (state?.message) return <p className="fm-ok" role="status">{state.message}</p>;
  return (
    <form action={action} className="fm-form" noValidate>
      <Honeypot />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="ref" value={refId} />
      <input type="hidden" name="path" value={path} />
      <label>Why are you reporting this?
        <select name="reason" required defaultValue={v.reason ?? ""}>
          <option value="" disabled>Choose a reason</option>
          {REPORT_REASONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
        </select>
      </label>
      <label>Tell us more <small>(optional)</small>
        <textarea name="details" rows={4} maxLength={LIMITS.report.max} defaultValue={v.details} />
      </label>
      {!signedIn && (
        <label>Your email <small>(optional, only if you want a reply)</small>
          <input name="contact" type="email" maxLength={254} defaultValue={v.contact} autoComplete="email" />
        </label>
      )}
      {state?.error && <p className="field-error" role="alert">{state.error}</p>}
      <button type="submit" className="btn plate-btn" disabled={pending}>{pending ? "Sending…" : "Send report"}</button>
    </form>
  );
}
