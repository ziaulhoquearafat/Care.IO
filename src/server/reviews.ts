import "server-only";
import type { Types } from "mongoose";
import type { AppointmentDoc } from "@/models/appointment";
import type { DoctorDoc } from "@/models/doctor";
import { hideReasons, type ReviewDoc } from "@/models/review";
import { requireRole } from "./auth";
import { record } from "./log";
import { models } from "./models";

type Row = ReviewDoc & { _id: Types.ObjectId; createdAt: Date };
type Doc = DoctorDoc & { _id: Types.ObjectId };

const isId = (id: string) => /^[a-f\d]{24}$/.test(id);
const dayOf = (at: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(at);
const view = (r: Row) => ({ id: String(r._id), name: r.name, stars: r.stars, text: r.text ?? "", day: dayOf(r.createdAt), hidden: !!r.hidden, hiddenWhy: r.hiddenWhy ?? "", reported: r.reported ?? "" });

/** Only for a visit of your own that happened, and only once. */
export async function writeReview(visitId: string, stars: number, text: string) {
  const user = await requireRole("patient");
  if (!isId(visitId)) return false;
  const { Appointment, Review } = await models();
  const v = await Appointment.findOne({ _id: visitId, patientUserId: user.id, status: "completed" }).lean<AppointmentDoc & { _id: Types.ObjectId }>();
  if (!v) return false;
  try {
    await Review.create({ appointmentId: v._id, doctorId: v.doctorId, userId: user.id, name: user.name.trim().split(/\s+/)[0], stars, text });
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
  }
  return true;
}

/** Which of the patient's visits already have one. */
export async function myReviewed() {
  const user = await requireRole("patient");
  const { Review } = await models();
  const rows = await Review.find({ userId: user.id }, "appointmentId stars").lean<Row[]>();
  return new Map(rows.map((r) => [String(r.appointmentId), r.stars]));
}

/** What anyone may see on a doctor's page: no id of a patient or a visit. */
export async function publicReviews(slug: string) {
  const { Doctor, Review } = await models();
  const d = await Doctor.findOne({ slug, status: "approved" }, "_id").lean<Doc>();
  const rows = d ? await Review.find({ doctorId: d._id, hidden: false }).sort({ createdAt: -1 }).lean<Row[]>() : [];
  return {
    count: rows.length,
    average: rows.length ? rows.reduce((sum, r) => sum + r.stars, 0) / rows.length : 0,
    latest: rows.slice(0, 20).map((r) => ({ id: String(r._id), name: r.name, stars: r.stars, text: r.text ?? "", day: dayOf(r.createdAt) })),
  };
}

async function mine() {
  const user = await requireRole("doctor");
  const { Doctor } = await models();
  return { user, doctor: await Doctor.findOne({ userId: user.id, status: "approved" }, "_id").lean<Doc>() };
}

export async function doctorReviews() {
  const { doctor } = await mine();
  if (!doctor) return [];
  const { Review } = await models();
  return (await Review.find({ doctorId: doctor._id, hidden: false }).sort({ createdAt: -1 }).limit(100).lean<Row[]>()).map(view);
}

export async function reportReview(id: string, why: string) {
  const { doctor } = await mine();
  if (!doctor || !isId(id) || !(hideReasons as readonly string[]).includes(why)) return;
  const { Review } = await models();
  await Review.updateOne({ _id: id, doctorId: doctor._id, hidden: false }, { reported: why });
}

export async function adminReviews() {
  await requireRole("admin");
  const { Review, Doctor } = await models();
  // shortcut: the newest 200, add pages past that.
  const rows = await Review.find().sort({ createdAt: -1 }).limit(200).lean<Row[]>();
  const doctors = await Doctor.find({ _id: { $in: rows.map((r) => r.doctorId) } }, "name").lean<Doc[]>();
  return rows.map((r) => ({ ...view(r), doctor: doctors.find((d) => String(d._id) === String(r.doctorId))?.name ?? "" }));
}

export async function reportedReviews() {
  await requireRole("admin");
  return (await models()).Review.countDocuments({ hidden: false, reported: { $ne: null } });
}

/** An admin's answer: hide it for one of the reasons, or (with none) keep or put it back. */
export async function judgeReview(id: string, why: string | null) {
  const user = await requireRole("admin");
  if (!isId(id) || (why !== null && !(hideReasons as readonly string[]).includes(why))) return;
  const { Review, Doctor } = await models();
  const row = await Review.findOneAndUpdate(
    { _id: id },
    why === null ? { $set: { hidden: false }, $unset: { reported: 1, hiddenWhy: 1 } } : { $set: { hidden: true, hiddenWhy: why }, $unset: { reported: 1 } },
  ).lean<Row>();
  if (!row) return;
  const d = await Doctor.findById(row.doctorId, "name").lean<Doc>();
  await record(user, "site", `${why === null ? "Kept" : "Hid"} a review of ${d?.name ?? "a doctor"}`, why ?? "");
}
