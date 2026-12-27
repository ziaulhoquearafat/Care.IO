import mongoose, { type InferSchemaType, Schema } from "mongoose";

export const roles = ["patient", "doctor", "desk", "admin"] as const;

const schema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, default: "" },
    /** Always lower case: the forms see to that. */
    email: { type: String, required: true, unique: true },
    /** Never the password itself. Left out of every query that doesn't ask for it by name. */
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: roles, default: "patient", required: true },
    blocked: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof schema>;
export const User = (mongoose.models.User as mongoose.Model<UserDoc>) ?? mongoose.model("User", schema);
