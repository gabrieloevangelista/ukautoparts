/**
 * Real customer reviews only. UK law bans fake reviews and hiding bad ones,
 * so publish every genuine review, good or bad, and never write one here yourself.
 */
export interface Review {
  /** Slug of the part. */
  product: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  /** YYYY-MM-DD */
  date: string;
  car?: string;
  text: string;
  /** True only when you matched the review to an order. */
  verified: boolean;
}

export const REVIEWS: Review[] = [];
