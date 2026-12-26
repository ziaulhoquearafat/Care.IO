import "server-only";
import type { Types } from "mongoose";
import type { AppointmentDoc, FamilyDoc, VisitStatus } from "@/models/appointment";
import type { DoctorDoc } from "@/models/doctor";
import { comingDays, halfFrom, inTime, serialOf, slotsFor, startOf, VISIT } from "@/lib/slots";
import { dayLabel, taka, todayKey } from "@/lib/time";
import { requireRole } from "./auth";
import { record } from "./log";
import { hit } from "./database";
import { models } from "./models";
import { type Gateway, gateways, recordDeskPayment, startPayment } from "./payments";
import { tell, when } from "./visit-email";

// Every function starts with requireRole(), and a patient or doctor only ever reaches their own rows.

type Row = AppointmentDoc & { _id: Types.ObjectId };
type Doc = DoctorDoc & { _id: Types.ObjectId };

/** Upcoming visits one account may hold, so nobody can fill a doctor's week. */
const MOST = 10;

const isId = (id: string) => /^[a-f\d]{24}$/.test(id);
const duplicate = (error: unknown) => (error as { code?: number }).code === 11000;

/** What a screen may show of a visit. The reason for coming is left out unless asked for. */
async function views(rows: Row[], withWhy = false) {
  const { Doctor } = await models();
  const doctors = await Doctor.find({ _id: { $in: rows.map((r) => r.doctorId) } }).lean<Doc[]>();
  return rows.map((r) => {
    const d = doctors.find((x) => String(x._id) === String(r.doctorId));
    return {
      id: String(r._id),
      doctor: d?.name ?? "Doctor",
      slug: d?.slug ?? "",
      day: r.day,
      minute: r.minute,
      serial: r.serial,
      name: r.patientName,
      age: r.age ?? null,
      phone: r.phone,
      why: withWhy ? (r.why ?? "") : "",
      fee: r.fee,
      status: r.status as VisitStatus,
      pay: r.pay,
      method: r.method ?? null,
      cancelledBy: r.cancelledBy ?? null,
      cancelReason: r.cancelReason ?? "",
      upcoming: r.status === "confirmed" && r.startAt.getTime() > Date.now(),
      inTime: inTime(r.startAt),
      started: r.startAt.getTime() <= Date.now(),
      canMove: r.status === "confirmed" && !r.moved && inTime(r.startAt),
      holdUntil: r.status === "pending_payment" && r.holdUntil && r.holdUntil.getTime() > Date.now() ? r.holdUntil : null,
    };
  });
}
export type Visit = Awaited<ReturnType<typeof views>>[number];

const HOLD = 10 * 60_000;

/** Holds that ran out are let go by whoever next wants a time, so no timer is needed. */
export async function expireHolds() {
  const { Appointment } = await models();
  await Appointment.updateMany({ status: "pending_payment", holdUntil: { $lt: new Date() } }, { status: "expired", active: false });
}

/** The doctor, if `minute` on `day` is a time they sit. `early` lets the desk take a time that has just begun. */
async function openSlot(filter: { slug: string }, day: string, minute: number, days: string[], early = 0) {
  await expireHolds();
  const { Doctor } = await models();
  const d = await Doctor.findOne({ ...filter, status: "approved" }).lean<Doc>();
  if (!d || !days.includes(day)) return null;
  const schedule = d.schedule ?? [];
  if (!slotsFor(schedule, d.timeOff ?? [], day).includes(minute)) return null;
  if (startOf(day, minute).getTime() <= Date.now() - early * 60_000) return null;
  // Sittings always start on a whole visit, so two bookings can't half-overlap.
  return { doctor: d, serial: serialOf(schedule, day, minute), startAt: startOf(day, minute) };
}

const counted = { status: "completed" as const, halfFrom: null };

// ---------- the patient

async function me() {
  const user = await requireRole("patient");
  const { Family } = await models();
  const family = await Family.findOne({ userId: user.id }).lean<FamilyDoc>();
  const year = Number(todayKey().slice(0, 4));
  const members = (family?.members ?? []).map((m) => ({ id: String((m as { _id?: unknown })._id), name: m.name, relation: m.relation, age: year - m.born, phone: m.phone ?? "" }));
  return { user, members, year };
}

export async function myFamily() {
  const { user, members } = await me();
  const { Appointment } = await models();
  const next = await Appointment.find({ patientUserId: user.id, status: "confirmed", startAt: { $gt: new Date() } }).sort({ startAt: 1 }).lean<Row[]>();
  const nextFor = (who: string) => {
    const a = next.find((x) => x.patientName.toLowerCase() === who.toLowerCase());
    return a ? when(a.day, a.minute) : null;
  };
  return [
    { id: "me", name: user.name, relation: "You", age: null, phone: user.phone, next: nextFor(user.name) },
    ...members.map((m) => ({ ...m, next: nextFor(m.name) })),
  ];
}

export async function saveMember(data: { id: string; name: string; relation: string; age: number; phone: string }) {
  const { user, members, year } = await me();
  const { Family } = await models();
  const { id, age, ...rest } = data;
  const member = { ...rest, born: year - age };
  if (id) await Family.updateOne({ userId: user.id, "members._id": id }, { $set: Object.fromEntries(Object.entries(member).map(([k, v]) => [`members.$.${k}`, v])) });
  else if (members.length >= 10) return false;
  else await Family.updateOne({ userId: user.id }, { $push: { members: member } }, { upsert: true });
  return true;
}

export async function removeMember(id: string) {
  const user = await requireRole("patient");
  const { Family } = await models();
  if (isId(id)) await Family.updateOne({ userId: user.id }, { $pull: { members: { _id: id } } });
}

/** Who can be booked for, and which of them pays half for this doctor. */
export async function bookingPeople(slug: string, day: string) {
  const { user, members } = await me();
  const { Doctor, Appointment } = await models();
  const d = await Doctor.findOne({ slug, status: "approved" }, "_id").lean<Doc>();
  if (!d) return null;
  const seen = await Appointment.find({ patientUserId: user.id, doctorId: d._id, ...counted }, "day patientName").lean();
  return [{ id: "me", name: user.name, who: "You" }, ...members.map((m) => ({ id: m.id, name: m.name, who: `${m.relation}, ${m.age}` }))].map((p) => ({
    ...p,
    halfFrom: halfFrom(seen.filter((v) => v.patientName.toLowerCase() === p.name.toLowerCase()).map((v) => v.day), day),
  }));
}

type Booking = { day: string; minute: number; who: string; name: string; age: string; relation: string; phone: string; why: string; pay?: "desk" | Gateway };

export async function book(slug: string, data: Booking): Promise<{ id: string } | { url: string } | { taken: true } | { refused: string }> {
  const { user, members, year } = await me();
  if (!(await hit(`book:${user.id}`, 20, 3600)).ok) return { refused: "That’s a lot of bookings at once. Wait an hour, or call the desk." };
  const { Appointment, Family } = await models();
  const online = data.pay && data.pay !== "desk" ? data.pay : null;
  if (online && !gateways().includes(online)) return { refused: "That way of paying isn’t open. Choose another." };
  const slot = await openSlot({ slug }, data.day, data.minute, comingDays(todayKey()));
  if (!slot) return { taken: true };
  if ((await Appointment.countDocuments({ patientUserId: user.id, status: { $in: ["confirmed", "pending_payment"] }, startAt: { $gt: new Date() } })) >= MOST)
    return { refused: `You already have ${MOST} visits coming up. Cancel one first, or call the desk.` };

  let patient: { patientName: string; age?: number; phone: string };
  if (data.who === "me") patient = { patientName: user.name, phone: user.phone || data.phone };
  else if (data.who === "new") patient = { patientName: data.name, age: Number(data.age), phone: data.phone || user.phone };
  else {
    const member = members.find((m) => m.id === data.who);
    if (!member) return { refused: "That person isn’t in your family list any more. Reload the page." };
    patient = { patientName: member.name, age: member.age, phone: member.phone || user.phone };
  }
  if (!patient.phone) return { refused: "Add a phone number so the desk can reach you." };

  const seen = await Appointment.find({ patientUserId: user.id, doctorId: slot.doctor._id, ...counted }, "day patientName").lean();
  const half = halfFrom(seen.filter((v) => v.patientName.toLowerCase() === patient.patientName.toLowerCase()).map((v) => v.day), data.day);
  let made;
  try {
    made = await Appointment.create({
      ...patient,
      doctorId: slot.doctor._id,
      day: data.day,
      minute: data.minute,
      startAt: slot.startAt,
      serial: slot.serial,
      patientUserId: user.id,
      patientEmail: user.email,
      why: data.why,
      fee: half ? slot.doctor.fee / 2 : slot.doctor.fee,
      halfFrom: half,
      status: online ? "pending_payment" : "confirmed",
      ...(online && { holdUntil: new Date(Date.now() + HOLD) }),
      active: true,
      pay: "unpaid",
      source: "online",
    });
  } catch (error) {
    if (duplicate(error)) return { taken: true };
    throw error;
  }
  if (data.who === "new" && members.length < 10)
    await Family.updateOne({ userId: user.id }, { $push: { members: { name: data.name, relation: data.relation || "Family", born: year - Number(data.age), phone: data.phone } } }, { upsert: true });
  const id = String(made._id);
  if (!online) {
    confirmed(made, slot.doctor.name);
    return { id };
  }
  try {
    return { url: await startPayment(made.toObject(), online) };
  } catch (error) {
    console.error("[payment]", error instanceof Error ? error.message : "failed");
    await Appointment.updateOne({ _id: made._id, status: "pending_payment" }, { status: "expired", active: false });
    return { refused: "The payment page didn’t open, so nothing was charged. Try again, or choose to pay at the desk." };
  }
}

const confirmed = (v: { patientEmail?: string | null; patientName: string; serial: number; day: string; minute: number; fee: number }, doctor: string) =>
  tell(v.patientEmail, `Your visit on ${dayLabel(v.day)}`, `${v.patientName}, your serial is ${v.serial}`,
    `${when(v.day, v.minute)} with ${doctor}. Bring ${taka(v.fee)} for the desk and come ten minutes early.`);

/** The patient's own time that is still waiting for money. */
export async function myHold(slug: string, day: string, minute: number) {
  const user = await requireRole("patient");
  const { Appointment, Doctor } = await models();
  const d = await Doctor.findOne({ slug }, "_id").lean<Doc>();
  const row = d && (await Appointment.findOne({ doctorId: d._id, day, minute, patientUserId: user.id, status: "pending_payment", holdUntil: { $gt: new Date() } }, "_id").lean<Row>());
  return row ? String(row._id) : null;
}

const holding = (id: string, userId: string) => ({ _id: id, patientUserId: userId, status: "pending_payment" as const, holdUntil: { $gt: new Date() } });

/** Another go at paying, while the time is still held. */
export async function payHeld(id: string, gateway: Gateway): Promise<string | null> {
  const user = await requireRole("patient");
  if (!isId(id) || !gateways().includes(gateway) || !(await hit(`pay:${user.id}`, 20, 3600)).ok) return null;
  const { Appointment } = await models();
  const row = await Appointment.findOne(holding(id, user.id)).lean<Row>();
  return row ? startPayment(row, gateway) : null;
}

/** Keeps the held time and pays at the desk instead. */
export async function payAtDesk(id: string) {
  const user = await requireRole("patient");
  if (!isId(id)) return false;
  const { Appointment, Doctor } = await models();
  const row = await Appointment.findOneAndUpdate(holding(id, user.id), { $set: { status: "confirmed" }, $unset: { holdUntil: 1 } }, { returnDocument: "after" }).lean<Row>();
  if (!row) return false;
  const d = await Doctor.findById(row.doctorId, "name").lean<Doc>();
  confirmed(row, d?.name ?? "your doctor");
  return true;
}

export async function myVisits() {
  const user = await requireRole("patient");
  const { Appointment } = await models();
  // shortcut: the last 100 visits, page them when someone has more.
  const all = await views(await Appointment.find({ patientUserId: user.id, status: { $ne: "expired" } }).sort({ startAt: -1 }).limit(100).lean<Row[]>());
  return all.filter((v) => v.status !== "pending_payment" || v.holdUntil);
}

export async function myVisit(id: string) {
  const user = await requireRole("patient");
  if (!isId(id)) return null;
  const { Appointment } = await models();
  const row = await Appointment.findOne({ _id: id, patientUserId: user.id }).lean<Row>();
  return row ? (await views([row]))[0] : null;
}

/** Paid money goes back, unless the patient cancels late. */
async function cancel(filter: Record<string, unknown>, by: "patient" | "doctor" | "desk", reason: string, staff?: { id: string; name: string }) {
  const { Appointment, Payment } = await models();
  const row = await Appointment.findOne({ ...filter, status: { $in: ["pending_payment", "confirmed", "checked_in"] } }).lean<Row>();
  if (!row) return null;
  const refund = row.pay === "paid" && (by !== "patient" || inTime(row.startAt));
  const done = await Appointment.findOneAndUpdate(
    { _id: row._id, status: row.status },
    { $set: { status: "cancelled", active: false, cancelledBy: by, cancelReason: reason, ...(refund && { pay: "refund_pending" }) } },
    { returnDocument: "after" },
  ).lean<Row>();
  if (done && refund) await Payment.updateMany({ appointmentId: done._id, status: "paid" }, { status: "refund_pending", reason: `Cancelled by the ${by}` });
  if (done && staff) await record(staff, "visits", `Cancelled ${done.patientName}’s visit`, `${when(done.day, done.minute)}${reason ? `: ${reason}` : ""}${refund ? ". Fee to be returned" : ""}`);
  if (done && by !== "patient")
    tell(done.patientEmail, "Your visit was cancelled", "Your visit was cancelled",
      `We’re sorry. ${when(done.day, done.minute)} is cancelled${reason ? `: ${reason}` : ""}.${refund ? " What you paid will be returned." : ""} Please book another time.`);
  return done;
}

export async function cancelMine(id: string) {
  const user = await requireRole("patient");
  return isId(id) && !!(await cancel({ _id: id, patientUserId: user.id, startAt: { $gt: new Date() } }, "patient", ""));
}

/** Once, for free, six hours or more before. The fee stays as booked. */
export async function moveMine(id: string, day: string, minute: number): Promise<"moved" | "taken" | "no"> {
  const user = await requireRole("patient");
  if (!isId(id)) return "no";
  const { Appointment, Doctor } = await models();
  const row = await Appointment.findOne({ _id: id, patientUserId: user.id, status: "confirmed", moved: false }).lean<Row>();
  if (!row || !inTime(row.startAt)) return "no";
  const d = await Doctor.findById(row.doctorId, "slug").lean<Doc>();
  const slot = d && (await openSlot({ slug: d.slug }, day, minute, comingDays(todayKey())));
  if (!slot) return "taken";
  try {
    const done = await Appointment.updateOne({ _id: id, status: "confirmed", moved: false }, { $set: { day, minute, startAt: slot.startAt, serial: slot.serial, moved: true }, $unset: { remindedAt: 1 } });
    if (!done.modifiedCount) return "no";
  } catch (error) {
    if (duplicate(error)) return "taken";
    throw error;
  }
  tell(user.email, "Your visit was moved", `Your new serial is ${slot.serial}`, `${row.patientName} now sees ${slot.doctor.name} on ${when(day, minute)}.`);
  return "moved";
}

// ---------- the desk

export async function deskDay(day: string) {
  await requireRole("desk", "admin");
  const { Appointment } = await models();
  const rows = await Appointment.find({ day, status: { $ne: "expired" } }).sort({ minute: 1 }).lean<Row[]>();
  // Money counts on the day it was taken, whichever day the visit is.
  const from = startOf(todayKey(), 0);
  const taken = await Appointment.find({ paidAt: { $gte: from }, pay: { $in: ["paid", "refund_pending"] } }, "fee method").lean();
  const sum = (method: string) => taken.filter((t) => t.method === method).reduce((total, t) => total + t.fee, 0);
  return { visits: await views(rows), cash: sum("cash"), card: sum("card") };
}

export async function checkIn(id: string) {
  await requireRole("desk", "admin");
  const { Appointment } = await models();
  if (isId(id)) await Appointment.updateOne({ _id: id, status: "confirmed", day: todayKey() }, { status: "checked_in" });
}

export async function noShow(id: string) {
  await requireRole("desk", "admin");
  const { Appointment } = await models();
  if (isId(id)) await Appointment.updateOne({ _id: id, status: "confirmed", startAt: { $lt: new Date() } }, { status: "no_show" });
}

export async function takePayment(id: string, method: "cash" | "card") {
  const user = await requireRole("desk", "admin");
  const { Appointment } = await models();
  if (!isId(id)) return;
  const row = await Appointment.findOneAndUpdate(
    { _id: id, pay: "unpaid", status: { $in: ["confirmed", "checked_in", "completed"] } },
    { pay: "paid", method, paidAt: new Date(), takenBy: user.id },
  ).lean<Row>();
  if (!row) return;
  await recordDeskPayment(row._id, method, row.fee);
  await record(user, "money", `Took ${taka(row.fee)} by ${method}`, row.patientName);
}

export async function deskCancel(id: string) {
  const user = await requireRole("desk", "admin");
  if (isId(id)) await cancel({ _id: id }, "desk", "", user);
}

type DeskBooking = { doctor: string; day: string; minute: number; name: string; phone: string; age: number; payNow: "cash" | "card" | "later"; here?: "on" };

export async function deskBook(data: DeskBooking): Promise<{ serial: number } | { taken: true }> {
  const user = await requireRole("desk", "admin");
  const { Appointment } = await models();
  const today = todayKey();
  const slot = await openSlot({ slug: data.doctor }, data.day, data.minute, [today, ...comingDays(today)], VISIT);
  if (!slot) return { taken: true };
  const seen = await Appointment.find({ phone: data.phone, doctorId: slot.doctor._id, ...counted }, "day patientName").lean();
  const half = halfFrom(seen.filter((v) => v.patientName.toLowerCase() === data.name.toLowerCase()).map((v) => v.day), data.day);
  try {
    const made = await Appointment.create({
      doctorId: slot.doctor._id, day: data.day, minute: data.minute, startAt: slot.startAt, serial: slot.serial,
      patientName: data.name, phone: data.phone, age: data.age,
      fee: half ? slot.doctor.fee / 2 : slot.doctor.fee,
      halfFrom: half,
      status: data.here && data.day === today ? "checked_in" : "confirmed",
      active: true,
      source: "desk",
      ...(data.payNow === "later" ? { pay: "unpaid" } : { pay: "paid", method: data.payNow, paidAt: new Date(), takenBy: user.id }),
    });
    if (data.payNow !== "later") {
      await recordDeskPayment(made._id, data.payNow, made.fee);
      await record(user, "money", `Took ${taka(made.fee)} by ${data.payNow}`, data.name);
    }
  } catch (error) {
    if (duplicate(error)) return { taken: true };
    throw error;
  }
  return { serial: slot.serial };
}

// ---------- the doctor

async function mine() {
  const user = await requireRole("doctor");
  const { Doctor } = await models();
  const d = await Doctor.findOne({ userId: user.id, status: "approved" }, "_id").lean<Doc>();
  return d && { _id: d._id, by: { id: user.id, name: user.name } };
}

/** Today's list and the week after it, or null for a doctor without a practice. */
export async function myList() {
  const d = await mine();
  if (!d) return null;
  const { Appointment } = await models();
  const today = todayKey();
  const rows = await Appointment.find({ doctorId: d._id, day: { $in: [today, ...comingDays(today)] }, status: { $in: ["confirmed", "checked_in", "completed", "no_show"] } }).sort({ startAt: 1 }).lean<Row[]>();
  return views(rows, true);
}

export async function finishVisit(id: string) {
  const d = await mine();
  const { Appointment } = await models();
  if (d && isId(id)) await Appointment.updateOne({ _id: id, doctorId: d._id, status: "checked_in" }, { status: "completed" });
}

export async function doctorCancel(id: string, reason: string) {
  const d = await mine();
  if (d && isId(id)) await cancel({ _id: id, doctorId: d._id }, "doctor", reason, d.by);
}

const during = (doctorId: Types.ObjectId, from: string, to: string) => ({ doctorId, status: { $in: ["confirmed" as const, "pending_payment" as const] }, day: { $gte: from, $lte: to }, startAt: { $gt: new Date() } });

/** How many booked visits a break would cancel. */
export async function bookedDuring(from: string, to: string) {
  const d = await mine();
  const { Appointment } = await models();
  return d ? Appointment.countDocuments(during(d._id, from, to)) : 0;
}

export async function cancelDuring(from: string, to: string) {
  const d = await mine();
  if (!d) return;
  const { Appointment } = await models();
  const rows = await Appointment.find(during(d._id, from, to), "_id").lean<Row[]>();
  for (const row of rows) await cancel({ _id: row._id, doctorId: d._id }, "doctor", "the doctor is away that day", d.by);
}
