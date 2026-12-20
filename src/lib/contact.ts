/** Input mask for UK numbers. +44 becomes 0, and other countries stay as typed. */
export function formatPhone(value: string) {
  const compact = value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "").replace(/^00/, "+").replace(/^\+440?(?=\d)/, "0");
  if (compact.startsWith("+")) return compact.slice(0, 16);
  const n = compact.slice(0, 11);
  const groups = /^02/.test(n) ? [3, 4, 4] : /^0(3|8|11|1\d1)/.test(n) ? [4, 3, 4] : [5, 6];
  const parts: string[] = [];
  let from = 0;
  for (const size of groups) {
    if (n.length > from) parts.push(n.slice(from, from + size));
    from += size;
  }
  return parts.join(" ");
}

const DOMAINS = ["gmail.com", "outlook.com", "hotmail.co.uk", "hotmail.com", "yahoo.co.uk", "icloud.com", "btinternet.com", "live.co.uk"];

/** Endings for an address being typed. Empty once it is complete or before there is a name. */
export function emailSuggestions(value: string) {
  const [name, domain = "", extra] = value.trim().split("@");
  if (!name || extra !== undefined || !value.includes("@") || DOMAINS.includes(domain.toLowerCase())) return [];
  return DOMAINS.filter((d) => d.startsWith(domain.toLowerCase())).slice(0, 5).map((d) => `${name}@${d}`);
}
