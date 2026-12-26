"use server";

import { revalidatePath } from "next/cache";
import { applyForm, type FormState, readForm } from "@/lib/validation";
import type { PaperKind } from "@/server/cloudinary";
import * as doctors from "@/server/doctors";

const here = "/for-doctors/apply";
const stale = { title: "That didn’t save", text: "Things have changed since you opened this page. Reload it." };

export async function paperTicket(kind: PaperKind) {
  return doctors.paperTicket(kind);
}

export async function sendApplication(_: FormState, form: FormData): Promise<FormState> {
  const read = readForm(applyForm, form, ["sitDays"]);
  if ("state" in read) return read.state;
  const uploads = { cert: String(form.get("cert")), degreeCert: String(form.get("degreeCert")), photo: String(form.get("photo")) };
  const { errors } = await doctors.apply(read.data, uploads);
  if (errors) return Object.keys(errors).length ? { errors } : { problem: stale };
  revalidatePath(here);
  return { done: "sent" };
}

export async function sendCert(_: FormState, form: FormData): Promise<FormState> {
  if (!(await doctors.resendCert(String(form.get("cert"))))) return { errors: { cert: "Add the new photo first." } };
  revalidatePath(here);
  return { done: "sent" };
}

export async function chooseMeeting(_: FormState, form: FormData): Promise<FormState> {
  const at = form.get("meet");
  if (typeof at !== "string") return { errors: { meet: "Pick one of the times." } };
  if (!(await doctors.pickMeeting(at))) return { problem: stale };
  revalidatePath(here);
  return { done: "picked" };
}
