"use server";

import { redirect } from "next/navigation";
import * as visits from "@/server/appointments";
import { requireRole } from "@/server/auth";

export async function payOnline(id: string, form: FormData) {
  await requireRole("patient");
  const gateway = form.get("gateway") === "stripe" ? "stripe" : "sslcommerz";
  const url = await visits.payHeld(id, gateway).catch((error) => {
    console.error("[payment]", error instanceof Error ? error.message : "failed");
    return null;
  });
  redirect(url ?? `/book/pay/${encodeURIComponent(id)}?failed=1`);
}

export async function payAtDesk(id: string) {
  await requireRole("patient");
  const kept = await visits.payAtDesk(id);
  redirect(kept ? `/book/ticket/${id}` : `/book/pay/${encodeURIComponent(id)}`);
}
