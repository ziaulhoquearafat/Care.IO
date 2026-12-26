import "server-only";
import { dbConnect } from "@/lib/dbConnect";
import { Doctor } from "@/models/doctor";
import { Specialty } from "@/models/specialty";

/** The models, once connected and once their unique indexes exist. */
export async function models() {
  await dbConnect();
  await Promise.all([Doctor.init(), Specialty.init()]);
  return { Doctor, Specialty };
}
