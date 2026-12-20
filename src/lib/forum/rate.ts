/** Posting limits and a small keyed throttle. Pure, with the clock passed in. */

export const POST_RULES = {
  /** Fewest seconds between any two posts from one person. */
  gapSeconds: 15,
  threadsPerHour: 3,
  commentsPer10Minutes: 8,
  commentsPerDay: 60,
} as const;

export interface Activity { threads: number[]; comments: number[] }
export type Decision = { ok: true } | { ok: false; retryAfterSeconds: number; error: string };

const within = (times: number[], now: number, ms: number) => times.filter((t) => now - t < ms);
const wait = (times: number[], limit: number, now: number, ms: number) => {
  const recent = within(times, now, ms).sort((a, b) => a - b);
  if (recent.length < limit) return 0;
  return Math.ceil((recent[recent.length - limit] + ms - now) / 1000);
};

function refuse(seconds: number, what: string): Decision {
  const s = Math.max(1, seconds);
  const when = s >= 120 ? `${Math.ceil(s / 60)} minutes` : `${s} second${s === 1 ? "" : "s"}`;
  return { ok: false, retryAfterSeconds: s, error: `You are posting too fast. ${what} Please try again in ${when}.` };
}

/** Decides whether this person may post a new thread or comment now. Admins are never limited. */
export function decidePost(kind: "thread" | "comment", activity: Activity, now: number, admin = false): Decision {
  if (admin) return { ok: true };
  const all = [...activity.threads, ...activity.comments];
  const last = all.length ? Math.max(...all) : 0;
  const gap = POST_RULES.gapSeconds * 1000 - (now - last);
  if (last && gap > 0) return refuse(Math.ceil(gap / 1000), "Give it a moment between posts.");
  if (kind === "thread") {
    const s = wait(activity.threads, POST_RULES.threadsPerHour, now, 3_600_000);
    if (s) return refuse(s, `You can start ${POST_RULES.threadsPerHour} threads an hour.`);
  } else {
    const a = wait(activity.comments, POST_RULES.commentsPer10Minutes, now, 600_000);
    if (a) return refuse(a, `You can post ${POST_RULES.commentsPer10Minutes} comments every 10 minutes.`);
    const b = wait(activity.comments, POST_RULES.commentsPerDay, now, 86_400_000);
    if (b) return refuse(b, `You can post ${POST_RULES.commentsPerDay} comments a day.`);
  }
  return { ok: true };
}

/** Counts hits per key in a sliding window. Per server instance, like the other limiter in this project. */
export function createThrottle(limit: number, windowMs: number, clock: () => number = Date.now) {
  const hits = new Map<string, number[]>();
  return (key: string): boolean => {
    const now = clock();
    if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) { hits.set(key, recent); return true; }
    recent.push(now);
    hits.set(key, recent);
    return false;
  };
}
