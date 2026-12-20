import "server-only";
import type { RegisteredCar } from "./registration";

const DVLA_URL = "https://driver-vehicle-licensing.api.gov.uk/vehicle-enquiry/v1/vehicles";
const DVSA_URL = "https://history.mot.api.gov.uk/v1/trade/vehicles/registration/";

export type Lookup = { status: "found"; car: RegisteredCar } | { status: "not-found" | "unavailable" | "not-configured" };

const env = (key: string) => process.env[key]?.trim() || undefined;

function dvsaConfig() {
  const clientId = env("DVSA_CLIENT_ID");
  const clientSecret = env("DVSA_CLIENT_SECRET");
  const tokenUrl = env("DVSA_TOKEN_URL");
  const apiKey = env("DVSA_API_KEY");
  const scope = env("DVSA_SCOPE") ?? "https://tapi.dvsa.gov.uk/.default";
  return clientId && clientSecret && tokenUrl && apiKey ? { clientId, clientSecret, tokenUrl, apiKey, scope } : null;
}

const number = (value: unknown) => {
  const n = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};
const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined);

type Partial = { car: RegisteredCar } | "not-found" | "unavailable";

async function read(response: Response, map: (data: Record<string, unknown>) => RegisteredCar | null): Promise<Partial> {
  if (response.status === 404 || response.status === 400) return "not-found";
  if (!response.ok) return "unavailable";
  const car = map(await response.json());
  return car ? { car } : "not-found";
}

/** DVLA Vehicle Enquiry Service: make, year, engine size and fuel. It does not return the model. */
async function askDvla(registration: string, apiKey: string): Promise<Partial> {
  const response = await fetch(DVLA_URL, {
    method: "POST",
    headers: { "x-api-key": apiKey, "content-type": "application/json" },
    body: JSON.stringify({ registrationNumber: registration }),
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  return read(response, (d) => {
    const make = text(d.make);
    return make ? { make, year: number(d.yearOfManufacture), engineCc: number(d.engineCapacity), fuel: text(d.fuelType) } : null;
  });
}

let token: { value: string; expires: number } | undefined;

async function dvsaToken(config: NonNullable<ReturnType<typeof dvsaConfig>>) {
  if (token && token.expires > Date.now()) return token.value;
  const response = await fetch(config.tokenUrl, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "client_credentials", client_id: config.clientId, client_secret: config.clientSecret, scope: config.scope,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error(`DVSA token request failed with ${response.status}`);
  const data = (await response.json()) as { access_token: string; expires_in: number };
  token = { value: data.access_token, expires: Date.now() + (data.expires_in - 60) * 1000 };
  return token.value;
}

/** DVSA MOT history: adds the model name. */
async function askDvsa(registration: string, config: NonNullable<ReturnType<typeof dvsaConfig>>): Promise<Partial> {
  const response = await fetch(DVSA_URL + encodeURIComponent(registration), {
    headers: { authorization: `Bearer ${await dvsaToken(config)}`, "x-api-key": config.apiKey },
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  return read(response, (d) => {
    const make = text(d.make);
    return make
      ? { make, model: text(d.model), year: number(d.manufactureDate ?? d.firstUsedDate), engineCc: number(d.engineSize), fuel: text(d.fuelType) }
      : null;
  });
}

/** Asks every configured service and merges the answers, so one outage does not stop the lookup. */
export async function lookupRegistration(registration: string): Promise<Lookup> {
  const dvlaKey = env("DVLA_API_KEY");
  const dvsa = dvsaConfig();
  const requests = [dvlaKey && askDvla(registration, dvlaKey), dvsa && askDvsa(registration, dvsa)].filter((r) => r !== null && r !== undefined && r !== "");
  if (!requests.length) return { status: "not-configured" };

  const answers = (await Promise.allSettled(requests as Promise<Partial>[])).map((r) => {
    if (r.status === "fulfilled") return r.value;
    // Never log the registration: it is personal data.
    console.error("Vehicle lookup failed:", r.reason instanceof Error ? r.reason.message : "unknown error");
    return "unavailable" as const;
  });
  const cars = answers.flatMap((a) => (typeof a === "object" ? [a.car] : []));
  if (cars.length) {
    const pick = <K extends keyof RegisteredCar>(key: K) => cars.map((c) => c[key]).find((v) => v !== undefined);
    return { status: "found", car: { make: cars[0].make, model: pick("model"), year: pick("year"), engineCc: pick("engineCc"), fuel: pick("fuel") } };
  }
  return { status: answers.includes("unavailable") ? "unavailable" : "not-found" };
}
