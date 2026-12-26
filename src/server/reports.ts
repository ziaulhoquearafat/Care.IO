import "server-only";
import type { Types } from "mongoose";
import type { AppointmentDoc } from "@/models/appointment";
import type { DoctorDoc } from "@/models/doctor";
import type { PaymentDoc } from "@/models/payment";
import { startOf } from "@/lib/slots";
import { todayKey } from "@/lib/time";
import { requireRole } from "./auth";
import { models } from "./models";

type Row = AppointmentDoc & { _id: Types.ObjectId };
type Doc = DoctorDoc & { _id: Types.ObjectId };

const back = (day: string, n: number) => new Date(Date.parse(day) - n * 86_400_000).toISOString().slice(0, 10);
const happened = ["confirmed", "checked_in", "completed", "no_show"] as const;

/** Today's numbers, a week of visits and this month's money. */
export async function clinicReport() {
  await requireRole("admin");
  const { Appointment, Payment, Doctor } = await models();
  const today = todayKey();
  const month = `${today.slice(0, 7)}-01`;
  const [visits, payments, doctors] = await Promise.all([
    Appointment.find({ day: { $gte: month < back(today, 6) ? month : back(today, 6), $lte: `${today.slice(0, 7)}-31` }, status: { $in: [...happened] } }, "day status doctorId fee").lean<Row[]>(),
    // Money counts on the day it was taken. What has gone back, or is waiting to, doesn't count.
    Payment.find({ status: "paid", paidAt: { $gte: startOf(month, 0) } }, "amount provider paidAt").lean<(PaymentDoc & { paidAt: Date })[]>(),
    Doctor.find({ status: { $in: ["approved", "suspended"] } }, "name").lean<Doc[]>(),
  ]);
  const now = visits.filter((v) => v.day === today);
  const count = (status: string) => now.filter((v) => v.status === status).length;
  const money = (rows: typeof payments) => rows.reduce((sum, p) => sum + p.amount, 0) / 100;
  const todays = payments.filter((p) => p.paidAt >= startOf(today, 0));
  const done = visits.filter((v) => v.status === "completed" && v.day >= month);
  return {
    today: { seen: count("completed"), waiting: count("checked_in"), toCome: count("confirmed"), missed: count("no_show"), all: now.length },
    week: Array.from({ length: 7 }, (_, i) => back(today, 6 - i)).map((day) => ({ day, value: visits.filter((v) => v.day === day).length })),
    taken: {
      today: money(todays),
      month: money(payments),
      ways: (["sslcommerz", "stripe", "cash", "card"] as const).map((way) => ({ way, sum: money(todays.filter((p) => p.provider === way)) })),
    },
    doctors: doctors
      .map((d) => {
        const mine = done.filter((v) => String(v.doctorId) === String(d._id));
        return { name: d.name, visits: mine.length, fees: mine.reduce((sum, v) => sum + v.fee, 0) };
      })
      .filter((d) => d.visits)
      .sort((a, b) => b.fees - a.fees),
  };
}

/** The doctor's own fees from visits finished this month. */
export async function myEarnings() {
  const user = await requireRole("doctor");
  const { Doctor, Appointment } = await models();
  const d = await Doctor.findOne({ userId: user.id, status: "approved" }, "_id").lean<Doc>();
  if (!d) return null;
  const today = todayKey();
  const rows = await Appointment.find({ doctorId: d._id, status: "completed", day: { $gte: `${today.slice(0, 7)}-01`, $lte: today } }, "day fee").lean<Row[]>();
  const sum = (list: Row[]) => list.reduce((total, v) => total + v.fee, 0);
  const days = [...new Set(rows.map((v) => v.day))].sort();
  return {
    month: sum(rows),
    visits: rows.length,
    today: sum(rows.filter((v) => v.day === today)),
    days: days.map((day) => ({ day, value: sum(rows.filter((v) => v.day === day)) })),
  };
}
