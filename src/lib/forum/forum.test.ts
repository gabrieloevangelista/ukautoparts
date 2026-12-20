import { describe, expect, it } from "vitest";
import { MODELS } from "@/data/vehicles";
import {
  checkComment, checkDisplayName, checkEmail, checkFullName, checkPhone, checkPassword, checkThreadBody, checkTitle,
  hasBlockedLanguage, hasLink, hasPhone, safeNext, tidy,
} from "./content";
import { findKnownIssue, issueKey, knownIssuesFor, knownTarget } from "./known";
import { createThrottle, decidePost } from "./rate";

describe("tidy", () => {
  it("trims, normalises line breaks and strips control characters", () => {
    expect(tidy("  hello\r\n\r\n\r\n\r\nworld \u0007\u200B ")).toBe("hello\n\nworld");
  });
});

describe("language filter", () => {
  it("blocks strong swearing and simple disguises", () => {
    expect(hasBlockedLanguage("this is fucking broken")).toBe(true);
    expect(hasBlockedLanguage("what a sh1t part")).toBe(true);
    expect(hasBlockedLanguage("f.u.c.k this")).toBe(true);
    expect(hasBlockedLanguage("c u n t")).toBe(true);
  });
  it("does not trip on innocent words that contain a blocked string", () => {
    for (const t of ["Scunthorpe", "the class assessment", "cockpit trim", "Penistone", "shiitake", "my old bastion", "classic M3"]) {
      expect(hasBlockedLanguage(t), t).toBe(false);
    }
  });
  it("leaves mild words alone", () => {
    expect(hasBlockedLanguage("bloody annoying, what a pain in the arse")).toBe(false);
  });
});

describe("link filter", () => {
  it("catches links, bare domains and email addresses", () => {
    for (const t of ["see https://x.test/a", "go to www.parts.co", "buy at cheapparts.co.uk now", "mail me a.b@mail.com", "visit shop dot com today"]) {
      expect(hasLink(t), t).toBe(true);
    }
  });
  it("allows ordinary text with numbers and dots", () => {
    for (const t of ["It cost £3.50 per litre at 12.5 psi", "Fixed it on 3.0 turbo engine. Then it ran.", "e.g. the N20 chain guides"]) {
      expect(hasLink(t), t).toBe(false);
    }
  });
  it("catches UK phone numbers", () => {
    expect(hasPhone("call me on 07700 900123")).toBe(true);
    expect(hasPhone("+44 7700 900123")).toBe(true);
    expect(hasPhone("it had 120000 miles")).toBe(false);
  });
});

describe("post checks", () => {
  it("enforces lengths", () => {
    expect(checkTitle("short").ok).toBe(false);
    expect(checkTitle("Rattle from the timing chain at cold start")).toEqual({ ok: true, value: "Rattle from the timing chain at cold start" });
    expect(checkThreadBody("x".repeat(19)).ok).toBe(false);
    expect(checkThreadBody("x".repeat(4001)).ok).toBe(false);
    expect(checkComment("a").ok).toBe(false);
    expect(checkComment("Same here, 80k miles.").ok).toBe(true);
  });
  it("rejects links for the public but lets the shop post them", () => {
    expect(checkComment("Try www.example.com for it").ok).toBe(false);
    expect(checkComment("Try www.example.com for it", true).ok).toBe(true);
  });
  it("rejects blocked language for everyone", () => {
    expect(checkComment("what a shit part", true).ok).toBe(false);
  });
});

describe("account fields", () => {
  it("validates display names", () => {
    expect(checkDisplayName("Dave_F30").ok).toBe(true);
    expect(checkDisplayName("ab").ok).toBe(false);
    expect(checkDisplayName("Dave <b>").ok).toBe(false);
    expect(checkDisplayName("Admin").ok).toBe(false);
    expect(checkDisplayName("The Shop").ok).toBe(false);
    expect(checkDisplayName("a d m i n").ok).toBe(false);
    expect(checkDisplayName("shop.com").ok).toBe(false);
  });
  it("validates email and password", () => {
    expect(checkEmail(" A@B.co ")).toEqual({ ok: true, value: "a@b.co" });
    expect(checkEmail("nope").ok).toBe(false);
    expect(checkPassword("short").ok).toBe(false);
    expect(checkPassword("aaaaaaaaaaaa").ok).toBe(false);
    expect(checkPassword("a-decent-pass-1").ok).toBe(true);
  });
});

describe("full name and phone", () => {
  it("accepts real names and numbers", () => {
    expect(checkFullName("  Dave   Mitchell ")).toEqual({ ok: true, value: "Dave Mitchell" });
    expect(checkFullName("Siobhán O’Brien-Smith").ok).toBe(true);
    expect(checkPhone("07700 900123").ok).toBe(true);
    expect(checkPhone("+44 (0)7700 900123").ok).toBe(true);
  });
  it("rejects rubbish", () => {
    for (const bad of ["", "D", "Dave <b>", "12345", "x".repeat(81)]) expect(checkFullName(bad).ok, bad).toBe(false);
    for (const bad of ["", "12345", "call me", "0770090012345678901"]) expect(checkPhone(bad).ok, bad).toBe(false);
  });
});

describe("safeNext", () => {
  it("keeps same-site paths only", () => {
    expect(safeNext("/forum/bmw-3-series-f30")).toBe("/forum/bmw-3-series-f30");
    for (const bad of ["//evil.com", "https://evil.com", "/\\evil.com", "javascript:alert(1)", "", null, undefined]) {
      expect(safeNext(bad)).toBe("/forum");
    }
  });
});

describe("decidePost", () => {
  const now = 10_000_000;
  it("allows a first post", () => expect(decidePost("thread", { threads: [], comments: [] }, now).ok).toBe(true));
  it("holds a gap between posts", () => {
    const d = decidePost("comment", { threads: [], comments: [now - 5_000] }, now);
    expect(d.ok).toBe(false);
    if (!d.ok) expect(d.retryAfterSeconds).toBe(10);
  });
  it("limits threads per hour and says when to retry", () => {
    const a = { threads: [now - 3_000_000, now - 2_000_000, now - 1_000_000], comments: [] };
    const d = decidePost("thread", a, now);
    expect(d.ok).toBe(false);
    if (!d.ok) expect(d.retryAfterSeconds).toBe(Math.ceil((a.threads[0] + 3_600_000 - now) / 1000));
  });
  it("limits comments per 10 minutes but not threads", () => {
    const comments = Array.from({ length: 8 }, (_, i) => now - 500_000 + i * 20_000);
    expect(decidePost("comment", { threads: [], comments }, now).ok).toBe(false);
    expect(decidePost("thread", { threads: [], comments }, now).ok).toBe(true);
  });
  it("never limits an admin", () => {
    expect(decidePost("comment", { threads: [], comments: [now - 1] }, now, true).ok).toBe(true);
  });
});

describe("createThrottle", () => {
  it("blocks after the limit and recovers when the window passes", () => {
    let t = 0;
    const hit = createThrottle(2, 1000, () => t);
    expect([hit("a"), hit("a"), hit("a"), hit("b")]).toEqual([false, false, true, false]);
    t = 1500;
    expect(hit("a")).toBe(false);
  });
});

describe("known issues", () => {
  it("builds stable, unique keys per model from the research data", () => {
    for (const m of MODELS) {
      const issues = knownIssuesFor(m.id);
      expect(new Set(issues.map((i) => i.key)).size).toBe(issues.length);
      for (const i of issues) expect(i.key).toMatch(/^known-[a-z0-9-]+-[a-z0-9]{4}$/);
    }
    expect(issueKey("Water pump failure")).toBe(issueKey("Water pump failure"));
  });
  it("merges model and engine faults and names the engine", () => {
    const issues = knownIssuesFor("bmw-3-series-f30");
    expect(issues.some((i) => i.origin === "model")).toBe(true);
    const chain = issues.find((i) => i.title.includes("timing chain guides"));
    expect(chain?.engine?.code).toBe("N20");
    expect(findKnownIssue("bmw-3-series-f30", chain!.key)).toBe(chain);
  });
  it("gives an empty list for unknown models and keeps targets per model", () => {
    expect(knownIssuesFor("nope")).toEqual([]);
    expect(knownTarget("a", "known-x")).not.toBe(knownTarget("b", "known-x"));
  });
});
