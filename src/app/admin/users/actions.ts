"use server";

import { revalidatePath } from "next/cache";
import { type FormState, inviteForm, readForm, refill } from "@/lib/validation";
import { requireRole } from "@/server/auth";
import { canSendEmail } from "@/server/email";
import { inviteStaff } from "@/server/users";

export async function invite(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("admin");
  const read = readForm(inviteForm, form);
  if ("state" in read) return read.state;
  const values = refill(form);
  if (!canSendEmail()) return { problem: { title: "We can’t send email yet", text: "Add RESEND_API_KEY to the site’s settings first." }, values };
  try {
    if (!(await inviteStaff(read.data))) return { errors: { email: "Someone already uses this email." }, values };
  } catch (error) {
    console.error("[invite]", error instanceof Error ? error.message : error);
    return { problem: { title: "The invite didn’t go out", text: "Nothing was saved. Try again in a minute." }, values };
  }
  revalidatePath("/admin/users");
  return { done: read.data.name };
}
