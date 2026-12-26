"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { type FormState, passwordForm, detailsForm, readForm, refill } from "@/lib/validation";
import { getAuth, requireRole } from "@/server/auth";
import { hit } from "@/server/database";

const broken = { title: "That didn’t save", text: "Nothing changed. Try again in a minute." };

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("patient");
  const read = readForm(detailsForm, form);
  if ("state" in read) return read.state;
  try {
    await (await getAuth()).api.updateUser({ body: read.data, headers: await headers() });
  } catch (error) {
    console.error("[settings]", error instanceof Error ? error.message : error);
    return { problem: broken, values: refill(form) };
  }
  revalidatePath("/patient", "layout");
  return { done: "Saved", values: read.data };
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireRole("patient");
  const read = readForm(passwordForm, form);
  if ("state" in read) return read.state;
  // Someone at an unlocked computer mustn't get to guess the current password.
  if (!(await hit(`password:${user.id}`, 5, 15 * 60)).ok) return { problem: { title: "That’s a lot of tries", text: "Wait 15 minutes, then try again." } };
  try {
    await (await getAuth()).api.changePassword({
      body: { currentPassword: read.data.current, newPassword: read.data.password, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError && error.body?.code === "INVALID_PASSWORD") return { errors: { current: "That isn’t your password." } };
    console.error("[settings]", error instanceof Error ? error.message : error);
    return { problem: broken };
  }
  return { done: "Changed" };
}
