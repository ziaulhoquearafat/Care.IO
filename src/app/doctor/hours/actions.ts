"use server";

import { revalidatePath } from "next/cache";
import { dayNames, times, todayKey, week } from "@/lib/time";
import { type FormState, readForm, timeOffForm } from "@/lib/validation";
import { requireRole } from "@/server/auth";
import * as visits from "@/server/appointments";
import * as doctors from "@/server/doctors";

const here = "/doctor/hours";

export async function saveWeek(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("doctor");
  const errors: Record<string, string> = {};
  const schedule = week.flatMap((day) => {
    if (!form.get(`on-${day}`)) return [];
    const [from, to] = [Number(form.get(`from-${day}`)), Number(form.get(`to-${day}`))];
    if (!times.includes(from) || !times.includes(to) || to <= from) errors[`to-${day}`] = `${dayNames[day]} has to end after it starts.`;
    return [{ day, from, to }];
  });
  if (Object.keys(errors).length) return { errors };
  await doctors.saveSchedule(schedule);
  revalidatePath(here);
  return { done: "Saved" };
}

export async function addTimeOff(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("doctor");
  const read = readForm(timeOffForm, form);
  if ("state" in read) return read.state;
  if (read.data.from < todayKey()) return { errors: { from: "This day has passed." } };
  const booked = await visits.bookedDuring(read.data.from, read.data.to);
  // Asked first: the answer has to be about these same days.
  if (booked && form.get("confirm") !== `${read.data.from}|${read.data.to}`)
    return {
      problem: { title: `${booked} ${booked === 1 ? "visit is" : "visits are"} booked in those days`, text: "Adding this time off cancels them. The patients see it only on the site, so ask the desk to call them." },
      values: { ...read.data, confirm: `${read.data.from}|${read.data.to}` },
    };
  await doctors.addTimeOff(read.data);
  if (booked) await visits.cancelDuring(read.data.from, read.data.to);
  revalidatePath(here);
  return { done: "Saved" };
}

export async function removeTimeOff(form: FormData) {
  await requireRole("doctor");
  const id = String(form.get("id"));
  if (/^[a-f\d]{24}$/.test(id)) await doctors.removeTimeOff(id);
  revalidatePath(here);
}
