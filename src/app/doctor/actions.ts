"use server";

import { revalidatePath } from "next/cache";
import * as visits from "@/server/appointments";
import { requireRole } from "@/server/auth";

export async function finish(form: FormData) {
  await requireRole("doctor");
  await visits.finishVisit(String(form.get("id")));
  revalidatePath("/doctor", "layout");
}

export async function cancel(form: FormData) {
  await requireRole("doctor");
  await visits.doctorCancel(String(form.get("id")), String(form.get("reason")).trim().slice(0, 200));
  revalidatePath("/doctor", "layout");
}
