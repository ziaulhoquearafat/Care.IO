import "server-only";
import { requireRole } from "./auth";
import { record } from "./log";
import { models } from "./models";
import { slugify } from "./slug";

export type SpecialtyRow = { id: string; name: string; say: string; on: boolean; doctors: number };

/** For forms: every specialty, shown or not, so a doctor can join one that has nobody yet. */
export async function specialtyOptions() {
  const { Specialty } = await models();
  const rows = await Specialty.find().sort({ order: 1 }).lean();
  return rows.map((s) => ({ id: String(s._id), name: s.name }));
}

export async function listSpecialties(): Promise<SpecialtyRow[]> {
  await requireRole("admin");
  const { Specialty, Doctor } = await models();
  const [rows, counts] = await Promise.all([
    Specialty.find().sort({ order: 1 }).lean(),
    Doctor.aggregate<{ _id: unknown; n: number }>([{ $match: { status: "approved" } }, { $group: { _id: "$specialtyId", n: { $sum: 1 } } }]),
  ]);
  return rows.map((s) => ({
    id: String(s._id),
    name: s.name,
    say: s.say,
    on: s.on,
    doctors: counts.find((c) => String(c._id) === String(s._id))?.n ?? 0,
  }));
}

/** Adds one (empty id) or changes one. False when another already has the name. A new one starts hidden. */
export async function saveSpecialty({ id, name, say }: { id: string; name: string; say: string }) {
  const admin = await requireRole("admin");
  const { Specialty } = await models();
  try {
    // The slug stays as it was, so links to the specialty keep working.
    if (id) await Specialty.updateOne({ _id: id }, { name, say });
    else {
      const last = await Specialty.findOne().sort({ order: -1 }).lean();
      await Specialty.create({ name, say, slug: slugify(name), order: (last?.order ?? 0) + 1 });
    }
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return false;
    throw error;
  }
  await record(admin, "site", `${id ? "Changed" : "Added"} the specialty ${name}`);
  return true;
}

export async function showSpecialty(id: string, on: boolean) {
  const admin = await requireRole("admin");
  const { Specialty } = await models();
  const row = await Specialty.findOneAndUpdate({ _id: id }, { on }).lean();
  if (row) await record(admin, "site", `${on ? "Showed" : "Hid"} the specialty ${row.name}`);
}

/** Swaps it with its neighbour: -1 is up, 1 is down. */
export async function moveSpecialty(id: string, by: -1 | 1) {
  await requireRole("admin");
  const { Specialty } = await models();
  const rows = await Specialty.find().sort({ order: 1 }).lean();
  const at = rows.findIndex((s) => String(s._id) === id);
  const [a, b] = [rows[at], rows[at + by]];
  if (!a || !b) return;
  await Specialty.bulkWrite([
    { updateOne: { filter: { _id: a._id }, update: { order: b.order } } },
    { updateOne: { filter: { _id: b._id }, update: { order: a.order } } },
  ]);
}
