"use server";

import { revalidatePath } from "next/cache";
import { type FormState, profileForm, readForm } from "@/lib/validation";
import { requireRole } from "@/server/auth";
import * as doctors from "@/server/doctors";

const here = "/doctor/profile";

export async function save(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("doctor");
  const read = readForm(profileForm, form);
  if ("state" in read) return read.state;
  await doctors.saveProfile(read.data);
  revalidatePath(here);
  return { done: "Saved" };
}

export async function changePhoto(upload: string) {
  const ok = await doctors.savePhoto(String(upload));
  revalidatePath(here);
  return ok;
}
