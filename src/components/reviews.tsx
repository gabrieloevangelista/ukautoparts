import { BadgeCheck, Star } from "lucide-react";
import { SHOP } from "@/data/shop";
import type { Product } from "@/data/types";
import { ratingSummary, reviewsFor } from "@/lib/reviews";
import { ReviewForm } from "./review-form";

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function Stars({ value }: { value: number }) {
  return (
    <span className="stars" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={n <= Math.round(value) ? "on" : undefined} />)}
    </span>
  );
}

export function Reviews({ product }: { product: Product }) {
  const reviews = reviewsFor(product.slug);
  const summary = ratingSummary(reviews);
  const canSend = Boolean(SHOP.email);
  return (
    <section className="panel block reviews" id="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">Customer reviews</h2>
      {summary ? (
        <div className="reviews-in">
          <div className="rating">
            <p><strong>{summary.average.toFixed(1)}</strong><Stars value={summary.average} /></p>
            <p className="muted">{summary.count} {summary.count === 1 ? "review" : "reviews"}</p>
            <ul>
              {summary.stars.map((s) => (
                <li key={s.rating}>
                  <span>{s.rating} star</span>
                  <span className="bar" aria-hidden><i style={{ width: `${(s.count / summary.count) * 100}%` }} /></span>
                  <span>{s.count}</span>
                </li>
              ))}
            </ul>
          </div>
          <ul className="review-list">
            {reviews.map((r) => (
              <li key={`${r.author}-${r.date}`}>
                <Stars value={r.rating} />
                <p>{r.text}</p>
                <p className="muted small">
                  {r.author}{r.car && `, ${r.car}`}, <time dateTime={r.date}>{date.format(new Date(r.date))}</time>
                  {r.verified && <span className="verified"><BadgeCheck />Verified purchase</span>}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="no-reviews">No reviews yet. {canSend ? "If you have bought and fitted this part, be the first to write one." : "Reviews from customers who have bought this part will appear here."}</p>
      )}
      {canSend && <ReviewForm part={product.name} />}
    </section>
  );
}
