"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/server/auth";
import * as payments from "@/server/payments";

export async function markRefunded(form: FormData) {
  await requireRole("admin");
  await payments.markRefunded(String(form.get("id")));
  revalidatePath("/admin", "layout");
}
