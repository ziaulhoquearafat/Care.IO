import mongoose, { type InferSchemaType, Schema } from "mongoose";

export const visitStatuses = ["pending_payment", "confirmed", "checked_in", "completed", "cancelled", "no_show", "expired"] as const;
export type VisitStatus = (typeof visitStatuses)[number];
export const payStatuses = ["unpaid", "paid", "refund_pending", "refunded"] as const;

const schema = new Schema(
  {
    doctorId: { type: Schema.Types.ObjectId, ref: "Doctor", required: true },
    // Kept both ways: the clinic day and minute for showing, the real instant for rules like "6 hours before".
    day: { type: String, required: true },
    minute: { type: Number, required: true },
    startAt: { type: Date, required: true },
    serial: { type: Number, required: true },
    // Empty for someone the desk booked.
    patientUserId: String,
    patientEmail: String,
    patientName: { type: String, required: true },
    age: Number,
    phone: { type: String, required: true },
    why: { type: String, default: "" },
    // Whole taka, copied at booking time so a new fee never changes an old visit.
    fee: { type: Number, required: true },
    halfFrom: String,
    status: { type: String, enum: visitStatuses, required: true },
    // True while the time is taken. Cancelling, or a hold running out, frees it.
    active: { type: Boolean, required: true },
    pay: { type: String, enum: payStatuses, required: true },
    method: { type: String, enum: ["cash", "card", "sslcommerz", "stripe"] },
    // While paying online: the time is kept until then.
    holdUntil: Date,
    paidTran: String,
    paidAt: Date,
    takenBy: String,
    source: { type: String, enum: ["online", "desk"], required: true },
    moved: { type: Boolean, default: false },
    cancelledBy: { type: String, enum: ["patient", "doctor", "desk"] },
    cancelReason: String,
    // When the evening-before email went out.
    remindedAt: Date,
  },
  { timestamps: true },
);
// The database itself refuses a second booking of the same time, however many ask at once.
schema.index({ doctorId: 1, startAt: 1 }, { unique: true, partialFilterExpression: { active: true } });
schema.index({ patientUserId: 1, startAt: -1 });
schema.index({ day: 1 });

export type AppointmentDoc = InferSchemaType<typeof schema>;
export const Appointment = (mongoose.models.Appointment as mongoose.Model<AppointmentDoc>) ?? mongoose.model("Appointment", schema);

/** The people an account books for, besides its owner. */
const family = new Schema({
  userId: { type: String, required: true, unique: true },
  members: [{ name: { type: String, required: true }, relation: { type: String, required: true }, born: { type: Number, required: true }, phone: String }],
});
export type FamilyDoc = InferSchemaType<typeof family>;
export const Family = (mongoose.models.Family as mongoose.Model<FamilyDoc>) ?? mongoose.model("Family", family);
