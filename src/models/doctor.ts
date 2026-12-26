import mongoose, { type InferSchemaType, Schema } from "mongoose";

export const statuses = ["checking", "returned", "meeting", "declined", "approved", "suspended"] as const;
export type Status = (typeof statuses)[number];

const paper = new Schema(
  { publicId: { type: String, required: true }, version: { type: Number, required: true }, format: { type: String, required: true } },
  { _id: false },
);
const sitting = new Schema(
  // day: 0 is Sunday. from/to: minutes after midnight, Dhaka time.
  { day: { type: Number, required: true }, from: { type: Number, required: true }, to: { type: Number, required: true } },
  { _id: false },
);
// Whole days, "2026-12-31". Both ends included.
const away = new Schema({ from: { type: String, required: true }, to: { type: String, required: true } });

/** One person's application, and their page once it's approved. */
const schema = new Schema(
  {
    userId: { type: String, required: true, unique: true },
    status: { type: String, enum: statuses, required: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    gender: { type: String, enum: ["woman", "man"], required: true },
    bmdcNo: { type: String, required: true, unique: true },
    specialtyId: { type: Schema.Types.ObjectId, ref: "Specialty", required: true },
    degrees: { type: String, required: true },
    years: { type: Number, required: true },
    fee: { type: Number, required: true },
    bio: { type: String, default: "" },
    sitDays: [Number],
    cert: { type: paper, required: true },
    degreeCert: { type: paper, required: true },
    photo: { type: paper, required: true },
    reason: String,
    note: String,
    meetTimes: [Date],
    meetAt: Date,
    decidedBy: String,
    decidedAt: Date,
    // At most seven sittings and a few breaks, so they live on the doctor rather than in their own collections.
    schedule: [sitting],
    timeOff: [away],
  },
  { timestamps: true },
);

export type DoctorDoc = InferSchemaType<typeof schema>;
export const Doctor = (mongoose.models.Doctor as mongoose.Model<DoctorDoc>) ?? mongoose.model("Doctor", schema);
