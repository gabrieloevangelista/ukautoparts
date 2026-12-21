import { describe, expect, it } from "vitest";
import { contactText, emailSuggestions, formatPhone } from "./contact";

describe("phone mask", () => {
  it.each([
    ["07700900123", "07700 900123"], ["+44 (0)7700 900123", "07700 900123"], ["00447700900123", "07700 900123"], ["+447700900123", "07700 900123"],
    ["02079460123", "020 7946 0123"], ["01614960123", "0161 496 0123"], ["08081570123", "0808 157 0123"], ["01865 496012", "01865 496012"],
    ["+353 1 234 5678", "+35312345678"], ["+4", "+4"], ["", ""], ["abc", ""],
  ])("formats %j", (typed, shown) => expect(formatPhone(typed)).toBe(shown));
  it("works one digit at a time", () => expect([..."07700900123"].reduce((t, d) => formatPhone(t + d), "")).toBe("07700 900123"));
});

describe("email suggestions", () => {
  it("completes the ending", () => {
    expect(emailSuggestions("sam@")[0]).toBe("sam@gmail.com");
    expect(emailSuggestions("sam@hot")).toEqual(["sam@hotmail.co.uk", "sam@hotmail.com"]);
  });
  it.each(["", "sam", "@gmail.com", "sam@gmail.com", "sam@company.co.uk", "a@b@c"])("stays quiet for %j", (v) => expect(emailSuggestions(v)).toEqual([]));
});

describe("contact message", () => {
  it("builds the WhatsApp text and leaves out an empty car", () => {
    expect(contactText({ name: " Sam ", car: "", topic: "A part or fitment", message: " Does this fit? " })).toBe("Hello, my name is Sam.\nAbout: A part or fitment\n\nDoes this fit?");
    expect(contactText({ name: "Sam", car: "BMW 3 Series", topic: "", message: "Hi" })).toContain("Car: BMW 3 Series");
  });
});
