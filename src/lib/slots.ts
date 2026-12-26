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
