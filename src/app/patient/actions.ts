"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { type FormState, memberForm, moveForm, readForm, refill , reviewForm } from "@/lib/validation";
import * as visits from "@/server/appointments";
import { requireRole } from "@/server/auth";
import * as reviews from "@/server/reviews";

const id = (form: FormData) => String(form.get("id"));

export async function cancelVisit(form: FormData) {
  await requireRole("patient");
  await visits.cancelMine(id(form));
  revalidatePath("/patient", "layout");
}

export async function moveVisit(visit: string, form: FormData) {
  await requireRole("patient");
  const [day, minute] = String(form.get("slot")).split("|");
  const slot = moveForm.safeParse({ day, minute });
  const result = slot.success ? await visits.moveMine(visit, slot.data.day, slot.data.minute) : "taken";
  revalidatePath("/patient", "layout");
  redirect(result === "moved" ? "/patient/visits" : `/patient/visits/${encodeURIComponent(visit)}/move?missed=1`);
}

export async function saveMember(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("patient");
  const read = readForm(memberForm, form);
  if ("state" in read) return read.state;
  if (!(await visits.saveMember(read.data))) return { problem: { title: "Your list is full", text: "Remove someone first." }, values: refill(form) };
  revalidatePath("/patient/family");
  return { done: "saved" };
}

export async function removeMember(form: FormData) {
  await requireRole("patient");
  await visits.removeMember(id(form));
  revalidatePath("/patient/family");
}

export async function review(form: FormData) {
  await requireRole("patient");
  const read = reviewForm.safeParse(Object.fromEntries(form));
  if (read.success) await reviews.writeReview(String(form.get("id")), read.data.stars, read.data.text);
  revalidatePath("/", "layout");
}
