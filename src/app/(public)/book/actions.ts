"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clinic } from "@/lib/clinic";
import { bookForm, type FormState, readForm, refill } from "@/lib/validation";
import * as visits from "@/server/appointments";
import { requireRole } from "@/server/auth";

export async function bookVisit(slug: string, _: FormState, form: FormData): Promise<FormState> {
  await requireRole("patient");
  const read = readForm(bookForm, form);
  if ("state" in read) return read.state;
  let result;
  try {
    result = await visits.book(slug, read.data);
  } catch (error) {
    console.error("[book]", error instanceof Error ? error.message : error);
    return { problem: { title: "Something broke on our side", text: `Nothing was booked. Try again, or call the desk on ${clinic.phone}.` }, values: refill(form) };
  }
  if ("id" in result) redirect(`/book/ticket/${result.id}`);
  if ("url" in result) redirect(result.url);
  // Drawn again with fresh times, the page shows that this one is gone.
  if ("taken" in result) {
    revalidatePath(`/book/${slug}`);
    return {};
  }
  return { problem: { title: "We couldn’t book that", text: result.refused }, values: refill(form) };
}
