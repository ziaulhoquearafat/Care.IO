"use server";

import { revalidatePath } from "next/cache";
import { type FormState, readForm, refill, staffForm } from "@/lib/validation";
import { requireRole } from "@/server/auth";
import { addStaff } from "@/server/users";

export async function add(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("admin");
  const read = readForm(staffForm, form);
  if ("state" in read) return read.state;
  const values = refill(form);
  try {
    if (!(await addStaff(read.data))) return { errors: { email: "Someone already uses this email." }, values };
  } catch (error) {
    console.error("[staff]", error instanceof Error ? error.message : error);
    return { problem: { title: "That didn’t save", text: "Try again in a minute." }, values };
  }
  revalidatePath("/admin/users");
  return { done: read.data.name };
}
