import "server-only";
import type { Types } from "mongoose";
import type { AppointmentDoc } from "@/models/appointment";
import type { DoctorDoc } from "@/models/doctor";
import type { PrescriptionDoc } from "@/models/prescription";
import type { Rx } from "@/lib/validation";
import { todayKey } from "@/lib/time";
import { requireRole } from "./auth";
import { models } from "./models";
import { tell } from "./visit-email";

// Every function starts with requireRole(). Admin and desk have no way in here, on purpose.

type Visit = AppointmentDoc & { _id: Types.ObjectId };
type Doc = DoctorDoc & { _id: Types.ObjectId };
type Row = PrescriptionDoc & { _id: Types.ObjectId };

const isId = (id: string) => /^[a-f\d]{24}$/.test(id);
const dayOf = (at: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(at);
/** The same person across visits: the name together with the phone they came in under. */
const person = (v: Visit) => `${v.patientName.trim().toLowerCase()} ${v.phone}`;

/** What goes on the paper. */
async function papers(rows: Row[], visits: Visit[]) {
  const { Doctor, Specialty } = await models();
  const doctors = await Doctor.find({ _id: { $in: rows.map((r) => r.doctorId) } }).lean<Doc[]>();
  const specialties = await Specialty.find().lean<{ _id: Types.ObjectId; name: string }[]>();
  return rows.flatMap((r) => {
    const v = visits.find((x) => String(x._id) === String(r.appointmentId));
    const d = doctors.find((x) => String(x._id) === String(r.doctorId));
    if (!v || !d) return [];
    return [{
      visit: String(v._id), day: v.day, name: v.patientName, age: v.age ?? null,
      doctor: { name: d.name, line: [d.degrees, specialties.find((s) => String(s._id) === String(d.specialtyId))?.name].filter(Boolean).join(", "), bmdcNo: d.bmdcNo },
      found: r.found ?? "",
      meds: r.meds.map((m) => ({ name: m.name, morning: m.morning ?? "0", noon: m.noon ?? "0", night: m.night ?? "0", food: m.food ?? "after", days: m.days ?? 0 })) as Rx["meds"],
      tests: r.tests ?? "", advice: r.advice ?? "", back: r.back ?? "",
      corrected: !!r.correctedAt,
    }];
  }).sort((a, b) => b.day.localeCompare(a.day));
}
export type Paper = Awaited<ReturnType<typeof papers>>[number];

async function mine() {
  const user = await requireRole("doctor");
  const { Doctor } = await models();
  return Doctor.findOne({ userId: user.id, status: "approved" }).lean<Doc>();
}

/** One of the doctor's visits, what was written for it, and what they wrote for this person before. */
export async function doctorVisit(id: string) {
  const d = await mine();
  if (!d || !isId(id)) return null;
  const { Appointment, Prescription, Specialty } = await models();
  const v = await Appointment.findOne({ _id: id, doctorId: d._id, status: { $in: ["confirmed", "checked_in", "completed"] } }).lean<Visit>();
  if (!v) return null;
  const theirs = (await Appointment.find({ doctorId: d._id, phone: v.phone }).lean<Visit[]>()).filter((x) => person(x) === person(v));
  const rows = await Prescription.find({ doctorId: d._id, appointmentId: { $in: theirs.map((x) => x._id) } }).lean<Row[]>();
  const written = rows.find((r) => String(r.appointmentId) === id);
  const all = await papers(rows, theirs);
  const specialty = await Specialty.findById(d.specialtyId, "name").lean<{ name: string }>();
  return {
    id, day: v.day, minute: v.minute, serial: v.serial, name: v.patientName, age: v.age ?? null, why: v.why ?? "", status: v.status,
    doctor: { name: d.name, line: [d.degrees, specialty?.name].filter(Boolean).join(", "), bmdcNo: d.bmdcNo },
    paper: all.find((p) => p.visit === id) ?? null,
    past: all.filter((p) => p.visit !== id),
    // A signed paper can be put right until the end of the day it was signed.
    canWrite: written ? dayOf(written.signedAt) === todayKey() : v.status === "checked_in" || v.status === "completed",
  };
}

/** Signs the paper and finishes the visit. False when this visit can't be written for. */
export async function sign(id: string, rx: Rx) {
  const d = await mine();
  if (!d || !isId(id)) return false;
  const { Appointment, Prescription } = await models();
  const v = await Appointment.findOne({ _id: id, doctorId: d._id, status: { $in: ["checked_in", "completed"] } }).lean<Visit>();
  if (!v) return false;
  const written = await Prescription.findOne({ appointmentId: v._id }).lean<Row>();
  if (written) {
    if (dayOf(written.signedAt) !== todayKey()) return false;
    await Prescription.updateOne({ _id: written._id, doctorId: d._id }, { ...rx, correctedAt: new Date() });
    return true;
  }
  try {
    await Prescription.create({ ...rx, appointmentId: v._id, doctorId: d._id, signedAt: new Date() });
  } catch (error) {
    // Pressed twice: the first one is on file.
    if ((error as { code?: number }).code === 11000) return true;
    throw error;
  }
  await Appointment.updateOne({ _id: v._id, status: "checked_in" }, { status: "completed" });
  // No health information goes into email.
  tell(v.patientEmail, "Your prescription is ready", "Your prescription is ready", `${d.name} has signed it. Sign in and open Prescriptions to read or print it.`);
  return true;
}

/** Everyone this doctor has seen, newest first. */
export async function myPatients(search: string) {
  const d = await mine();
  if (!d) return null;
  const { Appointment, Prescription } = await models();
  // shortcut: the last 1000 visits are grouped in memory, group in the database when a doctor passes that.
  const visits = await Appointment.find({ doctorId: d._id, status: "completed" }).sort({ startAt: -1 }).limit(1000).lean<Visit[]>();
  const written = new Set((await Prescription.find({ doctorId: d._id }, "appointmentId").lean<Row[]>()).map((r) => String(r.appointmentId)));
  const people = new Map<string, { name: string; age: number | null; last: string; visits: { id: string; day: string; written: boolean }[] }>();
  for (const v of visits) {
    const p = people.get(person(v)) ?? { name: v.patientName, age: v.age ?? null, last: v.day, visits: [] };
    p.visits.push({ id: String(v._id), day: v.day, written: written.has(String(v._id)) });
    people.set(person(v), p);
  }
  const q = search.trim().toLowerCase();
  return [...people.values()].filter((p) => p.name.toLowerCase().includes(q)).slice(0, 100);
}

/** Everything written for the people on this account. */
export async function myPrescriptions() {
  const user = await requireRole("patient");
  const { Appointment, Prescription } = await models();
  const visits = await Appointment.find({ patientUserId: user.id, status: "completed" }).lean<Visit[]>();
  const rows = await Prescription.find({ appointmentId: { $in: visits.map((v) => v._id) } }).lean<Row[]>();
  return papers(rows, visits);
}
