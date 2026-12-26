import "server-only";
import type { DoctorDoc } from "@/models/doctor";
import { type Away, comingDays, isAway, type Sitting, slotsFor, startOf, VISIT } from "@/lib/slots";
import { todayKey } from "@/lib/time";
import { photoUrl } from "./cloudinary";
import { models } from "./models";

// What anyone may see. Pick fields one by one: never an email, phone number or certificate.

export type PublicDoctor = {
  slug: string;
  name: string;
  gender: "woman" | "man";
  specialty: { name: string; say: string; slug: string; on: boolean };
  degrees: string;
  years: number;
  fee: number;
  bio: string;
  bmdcNo: string;
  photo: string;
  schedule: Sitting[];
  /** The next seven days with the times on each. */
  days: { key: string; times: number[]; sits: boolean }[];
  /** Set when time off covers every coming day: the last day of it. */
  awayUntil: string | null;
};

/** Approved doctors who have set their hours. The desk also books for today, while a time has only just begun. */
export async function publicDoctors(filter: { slug?: string } = {}, { today = false } = {}): Promise<PublicDoctor[]> {
  const { Doctor, Specialty, Appointment } = await models();
  const days = today ? [todayKey(), ...comingDays(todayKey())] : comingDays(todayKey());
  const [rows, specialties, booked] = await Promise.all([
    // shortcut: every doctor is read and then filtered in memory, move the filters into the query past a few hundred.
    Doctor.find({ ...filter, status: "approved", "schedule.0": { $exists: true } }).sort({ name: 1 }).lean<(DoctorDoc & { _id: unknown })[]>(),
    Specialty.find().lean(),
    Appointment.find({ active: true, day: { $in: days }, $nor: [{ status: "pending_payment", holdUntil: { $lt: new Date() } }] }, "doctorId day minute").lean(),
  ]);
  const taken = new Set(booked.map((a) => `${a.doctorId} ${a.day} ${a.minute}`));
  return rows.flatMap((d) => {
    const s = specialties.find((x) => String(x._id) === String(d.specialtyId));
    if (!s) return [];
    const schedule = (d.schedule ?? []).map(({ day, from, to }) => ({ day, from, to }));
    const timeOff: Away[] = (d.timeOff ?? []).map(({ from, to }) => ({ from, to }));
    return [{
      slug: d.slug,
      name: d.name,
      gender: d.gender,
      specialty: { name: s.name, say: s.say, slug: s.slug, on: s.on },
      degrees: d.degrees,
      years: d.years,
      fee: d.fee,
      bio: d.bio ?? "",
      bmdcNo: d.bmdcNo,
      photo: photoUrl(d.photo),
      schedule,
      days: days.map((key) => {
        const all = slotsFor(schedule, timeOff, key);
        return { key, sits: all.length > 0, times: all.filter((t) => !taken.has(`${d._id} ${key} ${t}`) && startOf(key, t).getTime() > Date.now() - VISIT * 60_000) };
      }),
      awayUntil: days.every((key) => isAway(timeOff, key)) ? timeOff.filter((t) => t.to >= days[0]).map((t) => t.to).sort().at(-1)! : null,
    }];
  });
}

/** The specialties an admin has switched on, in their order. */
export async function publicSpecialties() {
  const { Specialty } = await models();
  const rows = await Specialty.find({ on: true }).sort({ order: 1 }).lean();
  return rows.map(({ name, say, slug }) => ({ name, say, slug }));
}
