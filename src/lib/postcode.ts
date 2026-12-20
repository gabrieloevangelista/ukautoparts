const OUTWARD = "[A-Z]{1,2}\\d[A-Z\\d]?";
const FULL = new RegExp(`^(${OUTWARD})(\\d[A-Z]{2})$`);
/** Enough typed to know where the space goes: "SW1A1" or "M11A". */
const PARTIAL = [/^([A-Z]{1,2}\d[A-Z])(\d[A-Z]?)$/, new RegExp(`^(${OUTWARD})(\\d[A-Z])$`)];

export const cleanPostcode = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);

export const isPostcode = (value: string) => FULL.test(cleanPostcode(value));

/** Input mask: capitals, and the space as soon as its place is certain. */
export function formatPostcode(value: string) {
  const clean = cleanPostcode(value);
  const parts = [FULL, ...PARTIAL].map((re) => re.exec(clean)).find(Boolean);
  return parts ? `${parts[1]} ${parts[2]}` : clean;
}
