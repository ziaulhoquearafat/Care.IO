import "server-only";
import type { Types } from "mongoose";
import type { AppointmentDoc } from "@/models/appointment";
import type { DoctorDoc } from "@/models/doctor";
import { clinic } from "@/lib/clinic";
import { comingDays } from "@/lib/slots";
import { todayKey } from "@/lib/time";
import { canSendEmail, sendEmail } from "./email";
import { models } from "./models";
import { when } from "./visit-email";

/**
 * Emails everyone booked for tomorrow. Each visit is claimed before its email goes, so running twice sends once;
 * one that fails is let go again for the next run. Only the cron route calls this.
 */
export async function sendReminders() {
  if (!canSendEmail()) return { sent: 0, failed: 0 };
  const { Appointment, Doctor } = await models();
  const day = comingDays(todayKey())[0];
  const due = { day, status: "confirmed" as const, patientEmail: { $nin: [null, ""] }, remindedAt: null };
  let sent = 0;
  let failed = 0;
  // shortcut: one email after another within one minute-long request, batch them past a hundred or so visits a day.
  for (const { _id } of await Appointment.find(due, "_id").lean()) {
    const v = await Appointment.findOneAndUpdate({ ...due, _id }, { remindedAt: new Date() }).lean<AppointmentDoc & { _id: Types.ObjectId }>();
    if (!v) continue;
    try {
      const d = await Doctor.findById(v.doctorId, "name").lean<DoctorDoc>();
      const text = `${v.patientName} sees ${d?.name ?? "the doctor"} on ${when(v.day, v.minute)}. Serial ${v.serial}.`;
      await sendEmail({ to: v.patientEmail!, subject: "Your visit is tomorrow", preview: text, title: "See you tomorrow", text, button: { label: "See your visits", path: "/patient/visits" }, small: `Can’t come? Cancel on the site, or call the desk on ${clinic.phone}.` });
      sent++;
    } catch (error) {
      console.error("[reminder]", error instanceof Error ? error.message : "failed");
      await Appointment.updateOne({ _id }, { $unset: { remindedAt: 1 } });
      failed++;
    }
  }
  return { sent, failed };
}
