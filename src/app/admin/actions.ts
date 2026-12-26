"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/server/auth";
import { switchDoctor } from "@/server/doctors";
import { judgeReview } from "@/server/reviews";
import { blockUser } from "@/server/users";

const done = () => revalidatePath("/", "layout");

export async function setDoctor(form: FormData) {
  await requireRole("admin");
  await switchDoctor(String(form.get("id")), form.get("method") === "on");
  done();
}

export async function setBlocked(form: FormData) {
  await requireRole("admin");
  await blockUser(String(form.get("id")), false);
  done();
}

export async function blockNow(form: FormData) {
  await requireRole("admin");
  await blockUser(String(form.get("id")), true);
  done();
}

/** With a reason it is hidden, without one it stays up. */
export async function settleReview(form: FormData) {
  await requireRole("admin");
  await judgeReview(String(form.get("id")), form.has("why") ? String(form.get("why")) : null);
  done();
}
