"use server";

import { revalidatePath } from "next/cache";
import { declineForm, type FormState, readForm } from "@/lib/validation";
import { requireRole } from "@/server/auth";
import * as doctors from "@/server/doctors";

const stale = { title: "Nothing changed", text: "Someone else may have dealt with this one. Reload the page." };
// The list and the number in the menu.
const done = () => revalidatePath("/admin", "layout");

export async function offerMeeting(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("admin");
  // The picker gives a time with no zone. The clinic is in Dhaka, which has no summer time.
  const times = form.getAll("time").filter((t) => typeof t === "string" && t).map((t) => new Date(`${t}:00+06:00`));
  if (!times.length || times.some((t) => !(t.getTime() > Date.now()))) return { errors: { time: "Give at least one time, in the future." } };
  if (!(await doctors.offerMeeting(String(form.get("id")), times))) return { problem: stale };
  done();
  return { done: "sent" };
}

export async function decline(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("admin");
  const read = readForm(declineForm, form);
  if ("state" in read) return read.state;
  if (!(await doctors.decline(read.data.id, read.data.reason, read.data.note))) return { problem: stale };
  done();
  return { done: "sent" };
}

export async function approve(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("admin");
  if (!(await doctors.approve(String(form.get("id"))))) return { problem: stale };
  done();
  return { done: "approved" };
}
