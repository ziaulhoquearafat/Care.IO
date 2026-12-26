"use server";

import { revalidatePath } from "next/cache";
import { deskForm, type FormState, readForm, refill } from "@/lib/validation";
import * as visits from "@/server/appointments";
import { requireRole } from "@/server/auth";

const id = (form: FormData) => String(form.get("id"));
const fresh = () => {
  revalidatePath("/desk", "layout");
  revalidatePath("/admin/visits");
};

export async function checkIn(form: FormData) {
  await requireRole("desk", "admin");
  await visits.checkIn(id(form));
  fresh();
}

export async function noShow(form: FormData) {
  await requireRole("desk", "admin");
  await visits.noShow(id(form));
  fresh();
}

export async function takePayment(form: FormData) {
  await requireRole("desk", "admin");
  await visits.takePayment(id(form), form.get("method") === "card" ? "card" : "cash");
  fresh();
}

export async function cancel(form: FormData) {
  await requireRole("desk", "admin");
  await visits.deskCancel(id(form));
  fresh();
}

export async function book(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("desk", "admin");
  const read = readForm(deskForm, form);
  if ("state" in read) return read.state;
  const result = await visits.deskBook(read.data);
  fresh();
  if ("taken" in result) return { problem: { title: "That time was just taken", text: "Pick another above. What you typed is kept." }, values: refill(form) };
  return { done: String(result.serial) };
}
