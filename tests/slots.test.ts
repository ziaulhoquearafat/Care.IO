import { describe, expect, it } from "vitest";
import { findDoctors, readSearch } from "@/lib/find";
import { comingDays, halfFrom, inTime, serialOf, slotsFor, startOf, weekday } from "@/lib/slots";
import type { PublicDoctor } from "@/server/public";

describe("free times", () => {
  const sat = { day: 6, from: 600, to: 660 };

  it("offers seven days from tomorrow, across a year end", () => {
    expect(comingDays("2026-12-28")).toEqual(["2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04"]);
    expect(weekday("2027-01-02")).toBe(6);
  });

  it("cuts a sitting into whole twenty minute visits", () => {
    expect(slotsFor([sat], [], "2027-01-02")).toEqual([600, 620, 640]);
    expect(slotsFor([{ ...sat, to: 650 }], [], "2027-01-02")).toEqual([600, 620]);
    expect(slotsFor([sat], [], "2027-01-03")).toEqual([]);
  });

  it("has none during time off, first and last day included", () => {
    for (const day of [{ from: "2027-01-02", to: "2027-01-05" }, { from: "2026-12-30", to: "2027-01-02" }])
      expect(slotsFor([sat], [day], "2027-01-02")).toEqual([]);
    expect(slotsFor([sat], [{ from: "2027-01-03", to: "2027-01-05" }], "2027-01-02")).toHaveLength(3);
  });
});

describe("finding a doctor", () => {
  const doctor = (name: string, more: Partial<PublicDoctor>) =>
    ({ name, gender: "woman", fee: 800, bio: "", specialty: { name: "Medicine", say: "Fever, diabetes", slug: "medicine" }, days: [{ key: "d1", times: [], sits: true }, { key: "d2", times: [600], sits: true }], ...more }) as PublicDoctor;
  const all = [
    doctor("Dr. Farhana Islam", {}),
    doctor("Dr. Tanvir Ahmed", { gender: "man", fee: 1200, specialty: { name: "Heart", say: "Chest pain", slug: "heart", on: true }, days: [{ key: "d1", times: [900], sits: true }, { key: "d2", times: [], sits: false }] }),
  ];
  const names = (query: Record<string, string>) => findDoctors(all, readSearch(query)).map((d) => d.name.split(" ")[1]);

  it("filters and sorts by what the address says", () => {
    expect(names({})).toEqual(["Tanvir", "Farhana"]); // soonest first
    expect(names({ sort: "low" })).toEqual(["Farhana", "Tanvir"]);
    expect(names({ q: "my chest hurts" })).toEqual(["Tanvir"]);
    expect(names({ q: "dr. farhana" })).toEqual(["Farhana"]);
    expect(names({ q: "knee" })).toEqual([]);
    expect(names({ specialty: "heart" })).toEqual(["Tanvir"]);
    expect(names({ who: "man", fee: "1000" })).toEqual([]);
    expect(names({ day: "d2" })).toEqual(["Farhana"]);
    expect(names({ sort: "nonsense", fee: "abc" })).toHaveLength(2);
  });
});

describe("booking rules", () => {
  it("turns a Dhaka day and minute into one instant, and numbers the sitting", () => {
    expect(startOf("2027-01-02", 600).toISOString()).toBe("2027-01-02T04:00:00.000Z");
    expect(serialOf([{ day: 6, from: 600, to: 660 }], "2027-01-02", 640)).toBe(3);
  });

  it("gives money back until exactly six hours before", () => {
    const start = new Date("2027-01-02T04:00:00Z");
    expect(inTime(start, Date.parse("2027-01-01T22:00:00Z"))).toBe(true);
    expect(inTime(start, Date.parse("2027-01-01T22:00:01Z"))).toBe(false);
  });

  it("is half within 14 days of a full-fee visit, counted from the latest", () => {
    expect(halfFrom(["2027-01-01"], "2027-01-15")).toBe("2027-01-01");
    expect(halfFrom(["2027-01-01"], "2027-01-16")).toBeNull();
    expect(halfFrom(["2027-01-01", "2027-01-05"], "2027-01-10")).toBe("2027-01-05");
    expect(halfFrom(["2027-01-20"], "2027-01-10")).toBeNull();
  });
});
