import "server-only";
import { after } from "next/server";
import { clinic } from "@/lib/clinic";
import { clockTime, dayLabel } from "@/lib/time";
import { sendEmail } from "./email";

export const when = (day: string, minute: number) => `${dayLabel(day)} at ${clockTime(minute)}`;

/** Sent after the answer goes out. A visit the desk booked has no address, so nothing is sent. */
export function tell(to: string | null | undefined, subject: string, title: string, text: string) {
  if (!to) return;
  after(
    sendEmail({ to, subject, preview: text, title, text, button: { label: "See your visits", path: "/patient/visits" }, small: `Questions? Call the desk on ${clinic.phone}.` })
      .catch((e) => console.error("[visit email]", e instanceof Error ? e.message : "failed")),
  );
}
