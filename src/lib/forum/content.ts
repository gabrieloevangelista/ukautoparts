/** Pure rules for what may be posted. No I/O, so every rule is tested. */

export const LIMITS = {
  title: { min: 8, max: 120 },
  thread: { min: 20, max: 4000 },
  comment: { min: 2, max: 2000 },
  name: { min: 3, max: 24 },
  password: { min: 10, max: 72 },
  report: { max: 1500 },
} as const;

export type Check = { ok: true; value: string } | { ok: false; error: string };

/** Trims, removes control characters and caps blank lines. */
export function tidy(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E]/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// Strong swearing and slurs only. Mild words such as "arse" or "crap" are left alone on purpose.
// This is a starting list for the owner to extend, and a courtesy filter, not a guarantee.
const BLOCKED = [
  "fuck", "fucker", "fucking", "fucked", "motherfucker", "shit", "shite", "bullshit", "cunt", "twat", "wanker",
  "bollocks", "bastard", "slut", "whore", "dickhead", "prick",
  "nigger", "nigga", "paki", "faggot", "fag", "kike", "spic", "chink", "tranny", "retard", "retarded",
];
const BLOCKED_SET = new Set(BLOCKED);
const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s", "!": "i" };

/** True when the text holds a blocked word, including simple disguises such as f.u.c.k or sh1t. */
export function hasBlockedLanguage(text: string): boolean {
  const lower = text.toLowerCase();
  const plain = lower.replace(/[01345$@7!]/g, (c) => LEET[c]);
  const words = plain.split(/[^a-z]+/).filter(Boolean);
  if (words.some((w) => BLOCKED_SET.has(w))) return true;
  // Letters spaced out or dotted: "f u c k", "s.h.i.t".
  const spaced = plain.match(/\b(?:[a-z][\s.\-_*]+){3,}[a-z]\b/g) ?? [];
  return spaced.some((run) => BLOCKED_SET.has(run.replace(/[^a-z]/g, "")));
}

const TLDS = "com|net|org|co|uk|io|info|biz|xyz|ru|cn|tk|ly|me|app|dev|shop|store|online|site|link|click|top|club|live|eu|de|fr|es|it|nl|us|ca|au";
const LINK = new RegExp(
  `(?:https?:\\/\\/|www\\.|\\b[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.(?:${TLDS})\\b(?:\\/\\S*)?|\\b[\\w.+-]+@[\\w-]+\\.[a-z]{2,}\\b)`,
  "i",
);

/** Links, web addresses and email addresses. Posts from the public may not contain them. */
export function hasLink(text: string): boolean {
  return LINK.test(text.replace(/\s+(dot)\s+/gi, "."));
}

/** UK-style phone numbers, so people do not publish their own by accident. */
export function hasPhone(text: string): boolean {
  return /(?:\+44|\b0)\s?(?:\d[\s-]?){9,10}\b/.test(text);
}

function checkText(raw: string, label: string, min: number, max: number, admin: boolean): Check {
  const value = tidy(raw);
  if (value.length < min) return { ok: false, error: `${label} must be at least ${min} characters.` };
  if (value.length > max) return { ok: false, error: `${label} must be ${max} characters or fewer.` };
  if (hasBlockedLanguage(value)) return { ok: false, error: `Please keep ${label.toLowerCase()} civil. That wording is not allowed here. See the community rules.` };
  if (!admin && hasLink(value)) return { ok: false, error: "Links and email addresses are not allowed, to keep spam out. Describe where you found the information instead." };
  if (!admin && hasPhone(value)) return { ok: false, error: "Please do not post phone numbers. Keep personal details private." };
  return { ok: true, value };
}

export const checkTitle = (raw: string, admin = false) => checkText(raw, "The title", LIMITS.title.min, LIMITS.title.max, admin);
export const checkThreadBody = (raw: string, admin = false) => checkText(raw, "Your post", LIMITS.thread.min, LIMITS.thread.max, admin);
export const checkReviewText = (raw: string, admin = false) => checkText(raw, "Your review", 10, 1000, admin);
export const checkComment =(raw: string, admin = false) => checkText(raw, "Your comment", LIMITS.comment.min, LIMITS.comment.max, admin);

const RESERVED = ["admin", "administrator", "moderator", "mod", "staff", "shop", "owner", "support", "official", "team", "system"];

export function checkDisplayName(raw: string): Check {
  const value = tidy(raw).replace(/\s+/g, " ");
  if (value.length < LIMITS.name.min || value.length > LIMITS.name.max) {
    return { ok: false, error: `Username must be ${LIMITS.name.min} to ${LIMITS.name.max} characters.` };
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9 _-]*$/.test(value)) return { ok: false, error: "Username can use letters, numbers, spaces, hyphens and underscores." };
  const squeezed = value.toLowerCase().replace(/[^a-z]/g, "");
  if (RESERVED.some((r) => squeezed === r || squeezed.startsWith(r) || squeezed.endsWith(r))) {
    return { ok: false, error: "That username is reserved. Please choose another." };
  }
  if (hasBlockedLanguage(value) || hasLink(value)) return { ok: false, error: "Please choose a different username." };
  return { ok: true, value };
}

export function checkFullName(raw: string): Check {
  const value = tidy(raw).replace(/\s+/g, ' ');
  if (value.length < 2 || value.length > 80) return { ok: false, error: 'Enter your full name (2 to 80 characters).' };
  if (!/^[\p{L}][\p{L} .'’-]*$/u.test(value)) return { ok: false, error: 'Your full name can use letters, spaces, hyphens and apostrophes.' };
  return { ok: true, value };
}

/** UK and international numbers: digits, optionally with +, spaces, dashes or brackets. Stored as typed, tidied. */
export function checkPhone(raw: string): Check {
  const value = tidy(raw).replace(/\s+/g, ' ');
  const digits = value.replace(/\D/g, '');
  if (!/^\+?[\d ()-]+$/.test(value) || digits.length < 10 || digits.length > 15) {
    return { ok: false, error: 'Enter a phone number with 10 to 15 digits, for example 07700 900123.' };
  }
  return { ok: true, value };
}

export function checkEmail(raw: string): Check {
  const value = raw.trim().toLowerCase();
  if (value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return { ok: false, error: "Enter a valid email address." };
  return { ok: true, value };
}

export function checkPassword(raw: string): Check {
  if (raw.length < LIMITS.password.min) return { ok: false, error: `Password must be at least ${LIMITS.password.min} characters.` };
  if (raw.length > LIMITS.password.max) return { ok: false, error: `Password must be ${LIMITS.password.max} characters or fewer.` };
  if (/^(.)\1+$/.test(raw) || /^(password|12345678|qwertyuiop)/i.test(raw)) return { ok: false, error: "That password is too easy to guess." };
  return { ok: true, value: raw };
}

/** Only same-site paths. Stops a login link from sending people to another website. */
export function safeNext(next: string | null | undefined, fallback = "/forum"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\") || /[\u0000-\u001f]/.test(next)) return fallback;
  return next;
}

export const REPORT_REASONS = [
  { id: "illegal", label: "Illegal content" },
  { id: "abuse", label: "Abuse, hate or harassment" },
  { id: "spam", label: "Spam or advertising" },
  { id: "dangerous", label: "Dangerous or misleading advice" },
  { id: "private", label: "Private information" },
  { id: "other", label: "Something else" },
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number]["id"];
export const isReason = (v: string): v is ReportReason => REPORT_REASONS.some((r) => r.id === v);
