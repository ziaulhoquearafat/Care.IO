"use server";

import { revalidatePath } from "next/cache";
import { type FormState, readForm, specialtyForm } from "@/lib/validation";
import { requireRole } from "@/server/auth";
import * as specialties from "@/server/specialties";

const here = "/admin/specialties";

export async function save(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("admin");
  const read = readForm(specialtyForm, form);
  if ("state" in read) return read.state;
  if (!(await specialties.saveSpecialty(read.data))) return { errors: { name: "There’s already one with this name." } };
  revalidatePath(here);
  return { done: read.data.name };
}

export async function show(id: string, on: boolean) {
  await specialties.showSpecialty(String(id), on === true);
  revalidatePath(here);
}

export async function move(id: string, by: -1 | 1) {
  await specialties.moveSpecialty(String(id), by === -1 ? -1 : 1);
  revalidatePath(here);
}
