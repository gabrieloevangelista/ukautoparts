import { REVIEWS, type Review } from "@/data/reviews";

export const reviewsFor = (slug: string, all: Review[] = REVIEWS) =>
  all.filter((r) => r.product === slug).sort((a, b) => b.date.localeCompare(a.date));

export function ratingSummary(reviews: Review[]) {
  if (!reviews.length) return null;
  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  return {
    average: Math.round(average * 10) / 10,
    count: reviews.length,
    stars: ([5, 4, 3, 2, 1] as const).map((rating) => ({ rating, count: reviews.filter((r) => r.rating === rating).length })),
  };
}

export interface ReviewDraft {
  rating: number;
  name: string;
  car: string;
  text: string;
}

export function reviewMessage(part: string, d: ReviewDraft) {
  const lines = [`Review of: ${part}`, `Rating: ${d.rating} out of 5`, `Name: ${d.name.trim()}`];
  if (d.car.trim()) lines.push(`Car: ${d.car.trim()}`);
  return [...lines, "", d.text.trim()].join("\n");
}
