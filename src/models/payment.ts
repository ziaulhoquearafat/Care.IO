import mongoose, { type InferSchemaType, Schema } from "mongoose";

const schema = new Schema(
  {
    appointmentId: { type: Schema.Types.ObjectId, ref: "Appointment", required: true },
    // "cash" and "card" are taken at the desk, the other two on a gateway's own page.
    provider: { type: String, enum: ["cash", "card", "sslcommerz", "stripe"], required: true },
    tranId: { type: String, required: true, unique: true },
    // Paisa, so no amount is ever a fraction.
    amount: { type: Number, required: true },
    status: { type: String, enum: ["started", "failed", "paid", "refund_pending", "refunded"], required: true },
    /** What to search for in the gateway's panel. */
    reference: String,
    risky: Boolean,
    paidAt: Date,
    reason: String,
    refundedAt: Date,
    refundedBy: String,
  },
  { timestamps: true },
);
schema.index({ appointmentId: 1 });
schema.index({ status: 1, createdAt: -1 });

export type PaymentDoc = InferSchemaType<typeof schema>;
export const Payment = (mongoose.models.Payment as mongoose.Model<PaymentDoc>) ?? mongoose.model("Payment", schema);
