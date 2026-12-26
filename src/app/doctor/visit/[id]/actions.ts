"use server";

import { revalidatePath } from "next/cache";
import { clinic } from "@/lib/clinic";
import { type FormState, rxForm } from "@/lib/validation";
import { requireRole } from "@/server/auth";
import * as prescriptions from "@/server/prescriptions";

export async function signPrescription(id: string, _: FormState, form: FormData): Promise<FormState> {
  await requireRole("doctor");
  let sent: unknown;
  try {
    sent = JSON.parse(String(form.get("rx")));
  } catch {
    return { problem: { title: "Something went wrong", text: "Reload the page and try again." } };
  }
  const read = rxForm.safeParse(sent);
  if (!read.success) return { problem: { title: "Not signed yet", text: read.error.issues[0].message } };
  try {
    if (!(await prescriptions.sign(id, read.data)))
      return { problem: { title: "This visit can’t be written for", text: "The patient has to be checked in, and a signed paper can only be changed the same day." } };
  } catch (error) {
    // The error's text can hold what was typed, so only its name is logged.
    console.error("[prescription]", error instanceof Error ? error.name : "failed");
    return { problem: { title: "Something broke on our side", text: `Nothing was saved. Try again, or call the desk on ${clinic.phone}.` } };
  }
  revalidatePath("/doctor", "layout");
  return { done: "Signed" };
}
