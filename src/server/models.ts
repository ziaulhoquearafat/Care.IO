import "server-only";
import { dbConnect } from "@/lib/dbConnect";
import { Appointment, Family } from "@/models/appointment";
import { Payment } from "@/models/payment";
import { Log } from "@/models/log";
import { Review } from "@/models/review";
import { Prescription } from "@/models/prescription";
import { Doctor } from "@/models/doctor";
import { Specialty } from "@/models/specialty";
import { User } from "@/models/user";

/** The models, once connected and once their unique indexes exist. */
export async function models() {
  await dbConnect();
  await Promise.all([Doctor.init(), Specialty.init(), Appointment.init(), Family.init(), Payment.init(), Prescription.init(), Review.init(), Log.init(), User.init()]);
  return { Doctor, Specialty, Appointment, Family, Payment, Prescription, Review, Log, User };
}
