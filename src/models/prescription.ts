import mongoose, { type InferSchemaType, Schema } from "mongoose";

// Health information. Only the patient's account and the doctor who wrote it may ever be handed this.
const schema = new Schema(
  {
    appointmentId: { type: Schema.Types.ObjectId, ref: "Appointment", required: true, unique: true },
    doctorId: { type: Schema.Types.ObjectId, ref: "Doctor", required: true },
    found: { type: String, default: "" },
    meds: [{ _id: false, name: { type: String, required: true }, morning: String, noon: String, night: String, food: String, days: Number }],
    tests: { type: String, default: "" },
    advice: { type: String, default: "" },
    back: { type: String, default: "" },
    signedAt: { type: Date, required: true },
    correctedAt: Date,
  },
  { timestamps: true },
);
schema.index({ doctorId: 1 });

export type PrescriptionDoc = InferSchemaType<typeof schema>;
export const Prescription = (mongoose.models.Prescription as mongoose.Model<PrescriptionDoc>) ?? mongoose.model("Prescription", schema);
