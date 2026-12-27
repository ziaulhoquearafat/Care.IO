"use server";

import { revalidatePath } from "next/cache";
import { detailsForm, type FormState, readForm, refill } from "@/lib/validation";
import { requireRole } from "@/server/auth";
import { models } from "@/server/models";

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireRole("patient");
  const read = readForm(detailsForm, form);
  if ("state" in read) return read.state;
  try {
    const { User } = await models();
    await User.updateOne({ _id: user.id }, read.data);
  } catch (error) {
    console.error("[settings]", error instanceof Error ? error.message : error);
    return { problem: { title: "That didn’t save", text: "Nothing changed. Try again in a minute." }, values: refill(form) };
  }
  revalidatePath("/patient", "layout");
  return { done: "Saved", values: read.data };
}
