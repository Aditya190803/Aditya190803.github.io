import { describe, expect, it } from "vitest";
import { shopSign, slotsFor } from "../../public/demos/kora-coffee-house/hours.js";
import site from "../../public/demos/kora-coffee-house/data/site.json";

const at = (day: string, time: string) => {
  const [h, m] = time.split(":").map(Number);
  return { date: "2026-12-27", day, minutes: h * 60 + m };
};

describe("Kora's signboard", () => {
  it("puts the shutter up, half down and shut at the right minutes", () => {
    expect(shopSign(site.hours, at("Sunday", "09:00"))).toEqual({ state: "open", text: "Open until 6 pm today" });
    expect(shopSign(site.hours, at("Sunday", "16:59")).state).toBe("open");
    expect(shopSign(site.hours, at("Sunday", "17:00"))).toEqual({ state: "last", text: "Closing at 6 pm today" });
    expect(shopSign(site.hours, at("Sunday", "18:00"))).toEqual({ state: "closed", text: "Opens at 8 am tomorrow" });
    expect(shopSign(site.hours, at("Saturday", "08:59"))).toEqual({ state: "closed", text: "Opens at 9 am today" });
  });

  it("skips a day with no hours, and copes with none at all", () => {
    const noMonday = site.hours.filter((h) => h.day !== "Monday");
    expect(shopSign(noMonday, at("Sunday", "20:00")).text).toBe("Opens at 8 am on Tuesday");
    expect(shopSign([], at("Sunday", "20:00"))).toEqual({ state: "closed", text: "Closed for now" });
  });

  it("offers today's tables only while there is still an hour to sit", () => {
    expect(slotsFor(site.hours, "2026-12-27", at("Sunday", "16:00"))).toEqual(["16:30", "17:00"]);
    expect(slotsFor(site.hours, "2026-12-27", at("Sunday", "17:10"))).toEqual([]);
  });
});
