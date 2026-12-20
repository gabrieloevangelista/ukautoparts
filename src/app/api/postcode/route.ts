import { cleanPostcode, isPostcode } from "@/lib/postcode";
import { rateLimit } from "@/lib/rate-limit";

const API = "https://api.postcodes.io/postcodes/";
const limited = rateLimit(90);
const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/** Roads with an address in exactly this postcode, most common first. Empty when the map has none: a guess could send a parcel to the wrong road. */
async function findRoads({ postcode, latitude, longitude }: { postcode: string; latitude?: number; longitude?: number }): Promise<string[]> {
  if (!latitude || !longitude) return [];
  try {
    const response = await fetch(`https://photon.komoot.io/reverse?lat=${latitude}&lon=${longitude}&limit=30&radius=0.25`, { signal: AbortSignal.timeout(3000), next: { revalidate: 2_592_000 } });
    if (!response.ok) return [];
    const { features } = (await response.json()) as { features: { properties: { postcode?: string; street?: string } }[] };
    const count = new Map<string, number>();
    for (const { properties: p } of features) if (p.street && p.postcode === postcode) count.set(p.street, (count.get(p.street) ?? 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1]).map(([road]) => road);
  } catch {
    return [];
  }
}

/**
 * Full postcode: returns the town and roads. Part of one: returns suggestions.
 * Goes through our server so the visitor's address is not shared with postcodes.io (open ONS and Ordnance Survey data).
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { postcode?: unknown } | null;
  const typed = cleanPostcode(typeof body?.postcode === "string" ? body.postcode : "");
  if (typed.length < 2) return reply({ error: "invalid" }, 400);
  if (limited(request)) return reply({ error: "busy" }, 429);

  const full = isPostcode(typed);
  try {
    const response = await fetch(`${API}${typed}${full ? "" : "/autocomplete"}`, { signal: AbortSignal.timeout(5000), cache: "no-store" });
    if (response.status === 404) return reply({ error: "not-found" }, 404);
    if (!response.ok) return reply({ error: "unavailable" }, 503);
    const { result } = await response.json();
    if (!full) return reply({ suggestions: Array.isArray(result) ? result.slice(0, 6) : [] });
    return reply({ postcode: result.postcode, town: result.region === "London" ? "London" : (result.bua ?? result.admin_district ?? "").replace(/^City of /, ""), roads: await findRoads(result) });
  } catch {
    return reply({ error: "unavailable" }, 503);
  }
}
