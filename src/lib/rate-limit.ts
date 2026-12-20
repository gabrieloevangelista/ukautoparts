/** Per-visitor limit that protects the services we call. Counts per server instance, so add a firewall rule before heavy traffic. */
export function rateLimit(limit: number, windowMs = 60_000) {
  const hits = new Map<string, { count: number; reset: number }>();
  return (request: Request) => {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    const now = Date.now();
    if (hits.size > 5000) for (const [key, value] of hits) if (value.reset < now) hits.delete(key);
    const entry = hits.get(ip);
    if (!entry || entry.reset < now) {
      hits.set(ip, { count: 1, reset: now + windowMs });
      return false;
    }
    entry.count += 1;
    return entry.count > limit;
  };
}
