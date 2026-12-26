import { describe, expect, it } from "vitest";
import { openState } from "@/lib/clinic";

describe("opening hours, in Dhaka time (UTC+6)", () => {
  const at = (iso: string) => openState(new Date(iso));

  it("opens at 9 and closes at 9 pm", () => {
    expect(at("2026-12-26T02:59:00Z")).toEqual({ day: "Saturday", open: false }); // 8:59 am
    expect(at("2026-12-26T03:00:00Z").open).toBe(true);
    expect(at("2026-12-26T15:00:00Z").open).toBe(false); // 9 pm
  });

  it("opens at 4 pm on Friday", () => {
    expect(at("2027-01-01T06:00:00Z")).toEqual({ day: "Friday", open: false });
    expect(at("2027-01-01T10:00:00Z").open).toBe(true);
  });
});
