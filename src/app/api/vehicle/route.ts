import { lookupRegistration } from "@/lib/official-lookup";
import { rateLimit } from "@/lib/rate-limit";
import { cleanRegistration, isRegistration, matchCar } from "@/lib/registration";

const limited = rateLimit(10);
const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/** POST, so the registration never ends up in a URL or an access log. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { registration?: unknown } | null;
  const registration = cleanRegistration(typeof body?.registration === "string" ? body.registration : "");
  if (!isRegistration(registration)) return reply({ error: "invalid" }, 400);
  if (limited(request)) return reply({ error: "busy" }, 429);

  const result = await lookupRegistration(registration);
  if (result.status === "not-found") return reply({ error: "not-found" }, 404);
  if (result.status !== "found") return reply({ error: result.status }, 503);

  const { make, model, year, fuel } = result.car;
  const found = matchCar(result.car);
  const description = [year, make, model].filter(Boolean).join(" ");
  return reply({ make: found?.make ?? null, description, fuel, matches: found?.matches ?? [] });
}
