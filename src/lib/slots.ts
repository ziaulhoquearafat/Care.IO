/** Which times a doctor can be booked. Pure, so booking (Phase 4) can reuse it and take the booked ones away. */

export type Sitting = { day: number; from: number; to: number };
export type Away = { from: string; to: string };
export const VISIT = 20;

/** The seven clinic days on offer, "2026-12-27" and on, starting tomorrow (`today` is the date in Dhaka). */
export const comingDays = (today: string) =>
  Array.from({ length: 7 }, (_, i) => new Date(Date.parse(today) + (i + 1) * 86_400_000).toISOString().slice(0, 10));

export const weekday = (key: string) => new Date(key).getUTCDay();

export const isAway = (timeOff: Away[], key: string) => timeOff.some((t) => t.from <= key && key <= t.to);

/** Minutes after midnight at which a visit can start. Empty on a day off or during time off. */
export function slotsFor(schedule: Sitting[], timeOff: Away[], key: string) {
  const sitting = schedule.find((s) => s.day === weekday(key));
  if (!sitting || isAway(timeOff, key)) return [];
  const slots = [];
  for (let t = sitting.from; t + VISIT <= sitting.to; t += VISIT) slots.push(t);
  return slots;
}

/** The instant a visit starts. Dhaka is six hours ahead all year. */
export const startOf = (key: string, minute: number) => new Date(Date.parse(`${key}T00:00:00+06:00`) + minute * 60_000);

/** The number called at the desk: the place of the time in that day's sitting. */
export const serialOf = (schedule: Sitting[], key: string, minute: number) =>
  (minute - schedule.find((s) => s.day === weekday(key))!.from) / VISIT + 1;

/** A patient gets the fee back, or may move the visit, until six hours before. */
export const inTime = (startAt: Date, now = Date.now()) => startAt.getTime() - now >= 6 * 3_600_000;

/** The day of a full-fee visit that makes one on `key` half price: seen within the 14 days before. */
export const halfFrom = (fullVisits: string[], key: string) =>
  fullVisits.filter((d) => d < key && Date.parse(key) - Date.parse(d) <= 14 * 86_400_000).sort().at(-1) ?? null;
