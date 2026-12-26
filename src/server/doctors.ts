import "server-only";
import { after } from "next/server";
import type { DoctorDoc } from "@/models/doctor";
import { meetingTime, todayKey } from "@/lib/time";
import { getAuth, requireRole } from "./auth";
import { record } from "./log";
import { checkUpload, type PaperKind, paperKinds, photoUrl, privateLink, uploadTicket } from "./cloudinary";
import { hit } from "./database";
import { sendEmail } from "./email";
import { models } from "./models";
import { slugify } from "./slug";

// Every function here gets the person from the session, never from the form, unless it starts with requireRole("admin").

type Doctor = Omit<DoctorDoc, "meetTimes"> & { _id: unknown; createdAt: Date; meetTimes?: Date[] };

/** Emails after the answer. A failed email must not undo a decision that is already saved. */
function tell(doctor: { email: string }, mail: Omit<Parameters<typeof sendEmail>[0], "to">) {
  after(sendEmail({ to: doctor.email, ...mail }).catch((e) => console.error("[doctor email]", e instanceof Error ? e.message : "failed")));
}
const toApplication = (label: string) => ({ label, path: "/for-doctors/apply" });

/** Permission to upload one paper. Null after 30 in an hour. */
export async function paperTicket(kind: PaperKind) {
  const user = await requireRole("patient", "doctor");
  if (!paperKinds.includes(kind) || (user.role === "doctor" && kind !== "photo")) return null;
  // A new file replaces the old one in place, so nobody can swap a paper while the clinic is relying on it.
  if (user.role === "patient") {
    const { Doctor } = await models();
    if (await Doctor.exists({ userId: user.id, status: { $nin: ["declined", "returned"] } })) return null;
  }
  if (!(await hit(`upload:${user.id}`, 30, 3600)).ok) return null;
  return uploadTicket(user.id, kind);
}

/** The signed-in person's own application, or null. */
export async function myApplication() {
  const user = await requireRole("patient", "doctor");
  const { Doctor, Specialty } = await models();
  const doctor = await Doctor.findOne({ userId: user.id }).lean<Doctor>();
  if (!doctor) return null;
  const specialty = await Specialty.findById(doctor.specialtyId).lean();
  return {
    status: doctor.status,
    name: doctor.name,
    specialty: specialty?.name ?? "",
    sentAt: meetingTime(doctor.createdAt),
    reason: doctor.reason ?? "",
    note: doctor.note ?? "",
    meetTimes: (doctor.meetTimes ?? []).map((d) => ({ value: d.toISOString(), label: meetingTime(d) })),
    meetAt: doctor.meetAt ? meetingTime(doctor.meetAt) : null,
  };
}

type Application = {
  name: string; phone: string; gender: "woman" | "man"; bmdcNo: string; specialtyId: string;
  degrees: string; years: number; fee: number; sitDays: number[];
};

/** Saves a new application, or replaces a declined one. Says which boxes are wrong otherwise. */
export async function apply(data: Application, uploads: Record<PaperKind, string>) {
  const user = await requireRole("patient");
  const { Doctor, Specialty } = await models();

  const papers = Object.fromEntries(paperKinds.map((k) => [k, checkUpload(user.id, k, uploads[k])]));
  const missing = paperKinds.filter((k) => !papers[k]);
  if (missing.length) return { errors: Object.fromEntries(missing.map((k) => [k, "Add this one so we can check it."])) };
  if (!(await Specialty.exists({ _id: data.specialtyId }))) return { errors: { specialtyId: "Choose the closest one." } };

  const name = `Dr. ${data.name.replace(/^dr\.?\s+/i, "")}`;
  const base = slugify(name);
  const taken = await Doctor.exists({ slug: base, userId: { $ne: user.id } });
  const doc = {
    ...data,
    ...papers,
    name,
    email: user.email,
    slug: taken ? `${base}-${user.id.slice(-6).toLowerCase()}` : base,
    status: "checking",
  };
  try {
    // Only a declined application can be written over. Anyone else's upsert hits the unique userId.
    await Doctor.updateOne(
      { userId: user.id, status: "declined" },
      { $set: doc, $unset: { reason: 1, note: 1, meetAt: 1, meetTimes: 1, decidedBy: 1, decidedAt: 1 } },
      { upsert: true },
    );
  } catch (error) {
    const { code, keyPattern } = error as { code?: number; keyPattern?: Record<string, number> };
    if (code !== 11000) throw error;
    if (keyPattern?.bmdcNo) return { errors: { bmdcNo: "Another application uses this number. Call the desk if it’s yours." } };
    return { errors: {} };
  }
  tell({ email: user.email }, {
    subject: "We have your application",
    preview: "You’ll hear from us within three working days.",
    title: "We’re reading it",
    text: "A person at the clinic is checking your BMDC number and papers. You’ll have an answer within three working days.",
    button: toApplication("See your application"),
  });
  return { errors: null };
}

/** A clearer certificate, when the first one couldn't be read. */
export async function resendCert(upload: string) {
  const user = await requireRole("patient");
  const { Doctor } = await models();
  const cert = checkUpload(user.id, "cert", upload);
  if (!cert) return false;
  const { modifiedCount } = await Doctor.updateOne(
    { userId: user.id, status: "returned" },
    { $set: { cert, status: "checking" }, $unset: { reason: 1, note: 1 } },
  );
  return modifiedCount === 1;
}

/** The applicant takes one of the offered times. */
export async function pickMeeting(at: string) {
  const user = await requireRole("patient");
  const { Doctor } = await models();
  const date = new Date(at);
  if (Number.isNaN(date.getTime())) return false;
  const { modifiedCount } = await Doctor.updateOne({ userId: user.id, status: "meeting", meetTimes: date }, { meetAt: date });
  return modifiedCount === 1;
}

/** Everything still waiting, longest first. */
export async function listApplications() {
  await requireRole("admin");
  const { Doctor, Specialty } = await models();
  const [rows, specialties] = await Promise.all([
    Doctor.find({ status: { $in: ["checking", "returned", "meeting"] } }).sort({ createdAt: 1 }).lean<Doctor[]>(),
    Specialty.find().lean(),
  ]);
  return rows.map((d) => ({
    id: String(d._id),
    name: d.name,
    email: d.email,
    phone: d.phone,
    bmdcNo: d.bmdcNo,
    degrees: d.degrees,
    years: d.years,
    specialty: specialties.find((s) => String(s._id) === String(d.specialtyId))?.name ?? "",
    waited: Math.floor((Date.now() - d.createdAt.getTime()) / 86_400_000),
    status: d.status,
    meetAt: d.meetAt ? meetingTime(d.meetAt) : null,
    cert: privateLink(d.cert),
    degreeCert: privateLink(d.degreeCert),
    photo: photoUrl(d.photo),
  }));
}

/** Papers are fine: offer times to meet. False if someone else already moved it on. */
export async function offerMeeting(id: string, meetTimes: Date[]) {
  await requireRole("admin");
  const { Doctor } = await models();
  const doctor = await Doctor.findOneAndUpdate(
    { _id: id, status: { $in: ["checking", "meeting"] } },
    { $set: { status: "meeting", meetTimes }, $unset: { meetAt: 1 } },
  ).lean<Doctor>();
  if (!doctor) return false;
  tell(doctor, {
    subject: "Your papers are fine. Let’s meet",
    preview: "Pick a time that suits you.",
    title: "Let’s meet",
    text: `Pick one of these: ${meetTimes.map(meetingTime).join("; ")}. Bring the originals of your certificates.`,
    button: toApplication("Pick a time"),
  });
  return true;
}

/** An unreadable certificate is asked for again. Any other reason closes the application. */
export async function decline(id: string, reason: string, note: string) {
  const admin = await requireRole("admin");
  const { Doctor } = await models();
  const again = reason === "A certificate can’t be read";
  const doctor = await Doctor.findOneAndUpdate(
    { _id: id, status: { $in: ["checking", "returned", "meeting"] } },
    { status: again ? "returned" : "declined", reason, note, decidedBy: admin.id, decidedAt: new Date() },
  ).lean<Doctor>();
  if (!doctor) return false;
  await record(admin, "people", `${again ? "Asked for a certificate again from" : "Declined"} ${doctor.name}`, reason);
  tell(doctor, {
    subject: again ? "One paper needs another look" : "About your application",
    preview: reason,
    title: again ? "One paper needs another look" : "We can’t accept this application",
    text: `${reason}.${note ? ` ${note}` : ""} ${again ? "Send a clearer photo and we’ll carry on." : "You can fix it and apply again."}`,
    button: toApplication(again ? "Send it again" : "See your application"),
  });
  return true;
}

/** After the meeting. The account becomes a doctor's. */
export async function approve(id: string) {
  const admin = await requireRole("admin");
  const { Doctor } = await models();
  const doctor = await Doctor.findOne({ _id: id, status: "meeting", meetAt: { $ne: null } }).lean<Doctor>();
  if (!doctor) return false;
  // Role first: if the second write fails, Approve can simply be pressed again.
  await (await (await getAuth()).$context).internalAdapter.updateUser(doctor.userId, { role: "doctor", name: doctor.name });
  await Doctor.updateOne({ _id: id }, { status: "approved", decidedBy: admin.id, decidedAt: new Date() });
  await record(admin, "people", `Approved ${doctor.name}`, `BMDC ${doctor.bmdcNo}`);
  tell(doctor, {
    subject: "Welcome to the clinic, doctor",
    preview: "Set your hours so patients can book.",
    title: "Welcome to the clinic",
    text: "Your papers are in order. Sign in and set your hours. Your page stays hidden until you do.",
    button: { label: "Set your hours", path: "/doctor/hours" },
  });
  return true;
}

/** Everyone whose page is, or was, on the site. */
export async function listDoctors() {
  await requireRole("admin");
  const { Doctor, Specialty } = await models();
  const [rows, specialties] = await Promise.all([
    Doctor.find({ status: { $in: ["approved", "suspended"] } }).sort({ name: 1 }).lean<Doctor[]>(),
    Specialty.find().lean(),
  ]);
  return rows.map((d) => ({
    id: String(d._id),
    name: d.name,
    slug: d.slug,
    bmdcNo: d.bmdcNo,
    phone: d.phone,
    fee: d.fee,
    specialty: specialties.find((s) => String(s._id) === String(d.specialtyId))?.name ?? "",
    photo: photoUrl(d.photo),
    hasHours: !!d.schedule?.length,
    on: d.status === "approved",
  }));
}

/** Off: no page, no new bookings. Visits already booked stay, for the desk to sort out. History is never deleted. */
export async function switchDoctor(id: string, on: boolean) {
  const admin = await requireRole("admin");
  if (!/^[a-f\d]{24}$/.test(id)) return;
  const { Doctor } = await models();
  const doctor = await Doctor.findOneAndUpdate({ _id: id, status: on ? "suspended" : "approved" }, { status: on ? "approved" : "suspended" }).lean<Doctor>();
  if (doctor) await record(admin, "people", `Switched ${doctor.name}’s page ${on ? "on" : "off"}`);
}

export async function waitingApplications() {
  await requireRole("admin");
  const { Doctor } = await models();
  return Doctor.countDocuments({ status: { $in: ["checking", "returned", "meeting"] } });
}

/** The signed-in doctor's own page and hours. Null for a doctor account with no application behind it. */
export async function myPractice() {
  const user = await requireRole("doctor");
  const { Doctor, Specialty } = await models();
  const d = await Doctor.findOne({ userId: user.id, status: "approved" }).lean<Doctor & { timeOff: { _id: unknown; from: string; to: string }[] }>();
  if (!d) return null;
  const specialty = await Specialty.findById(d.specialtyId).lean();
  const today = todayKey();
  return {
    name: d.name,
    specialty: specialty?.name ?? "",
    degrees: d.degrees,
    bmdcNo: d.bmdcNo,
    bio: d.bio ?? "",
    fee: d.fee,
    photo: photoUrl(d.photo),
    schedule: (d.schedule ?? []).map(({ day, from, to }) => ({ day, from, to })),
    timeOff: (d.timeOff ?? [])
      .filter((t) => t.to >= today)
      .sort((a, b) => a.from.localeCompare(b.from))
      .map((t) => ({ id: String(t._id), from: t.from, to: t.to })),
  };
}

async function updateMine(update: Record<string, unknown>) {
  const user = await requireRole("doctor");
  const { Doctor } = await models();
  await Doctor.updateOne({ userId: user.id, status: "approved" }, update);
}

export const saveSchedule = (schedule: { day: number; from: number; to: number }[]) => updateMine({ schedule });
export const saveProfile = (profile: { bio: string; fee: number }) => updateMine(profile);
export const addTimeOff = (away: { from: string; to: string }) => updateMine({ $push: { timeOff: { $each: [away], $slice: -50 } } });
export const removeTimeOff = (id: string) => updateMine({ $pull: { timeOff: { _id: id } } });

export async function savePhoto(upload: string) {
  const user = await requireRole("doctor");
  const photo = checkUpload(user.id, "photo", upload);
  if (photo) await updateMine({ photo });
  return !!photo;
}
