"use client";

import { Star } from "lucide-react";
import { type FormEvent, useState } from "react";
import { SHOP } from "@/data/shop";
import { reviewMessage } from "@/lib/reviews";

/** Sends the review to the shop, which checks the order before publishing it. */
export function ReviewForm({ part }: { part: string }) {
  const [draft, setDraft] = useState({ rating: 0, name: "", car: "", text: "" });
  const set = (change: Partial<typeof draft>) => setDraft({ ...draft, ...change });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    window.location.href = `mailto:${SHOP.email}?subject=Part%20review&body=${encodeURIComponent(reviewMessage(part, draft))}`;
  };

  return (
    <details className="review-form">
      <summary className="btn outline">Write a review</summary>
      <form onSubmit={submit}>
        <fieldset>
          <legend>Your rating</legend>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n}>
              <input type="radio" name="rating" value={n} required checked={draft.rating === n} onChange={() => set({ rating: n })} />
              <Star className={n <= draft.rating ? "on" : undefined} aria-hidden /><span className="sr-only">{n} out of 5</span>
            </label>
          ))}
        </fieldset>
        <label>Name shown with the review<input name="name" required value={draft.name} onChange={(e) => set({ name: e.target.value })} autoComplete="name" maxLength={60} /></label>
        <label>Your car<input value={draft.car} onChange={(e) => set({ car: e.target.value })} placeholder="BMW 3 Series F30" maxLength={60} /></label>
        <label>Your review<textarea required value={draft.text} onChange={(e) => set({ text: e.target.value })} rows={4} maxLength={1000} /></label>
        <p className="muted small">We match each review to an order before it appears here. Good or bad, we publish it.</p>
        <button type="submit" className="btn plate-btn">Send by email</button>
      </form>
    </details>
  );
}
