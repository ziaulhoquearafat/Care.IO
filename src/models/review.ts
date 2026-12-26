import mongoose, { type InferSchemaType, Schema } from "mongoose";

export const hideReasons = ["Names a patient", "Gives away health details", "Rude or threatening words", "Not about the visit"] as const;

// Nobody can change what a patient wrote. It can only be taken off the site, with a reason.
const schema = new Schema(
  {
    appointmentId: { type: Schema.Types.ObjectId, ref: "Appointment", required: true, unique: true },
    doctorId: { type: Schema.Types.ObjectId, ref: "Doctor", required: true },
    userId: { type: String, required: true },
    /** The writer's first name, the only thing shown about them. */
    name: { type: String, required: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, default: "" },
    hidden: { type: Boolean, default: false },
    hiddenWhy: String,
    /** Set while the doctor's report waits for an admin. */
    reported: String,
  },
  { timestamps: true },
);
schema.index({ doctorId: 1, createdAt: -1 });

export type ReviewDoc = InferSchemaType<typeof schema>;
export const Review = (mongoose.models.Review as mongoose.Model<ReviewDoc>) ?? mongoose.model("Review", schema);
