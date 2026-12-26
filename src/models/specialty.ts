import mongoose, { type InferSchemaType, Schema } from "mongoose";

const schema = new Schema(
  {
    name: { type: String, required: true },
    /** What people come for, in everyday words. */
    say: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    order: { type: Number, required: true },
    /** Shown on the public site. */
    on: { type: Boolean, default: false },
  },
  // Two admins can't make "Heart" and "heart".
  { timestamps: true, collation: { locale: "en", strength: 2 } },
);
schema.index({ name: 1 }, { unique: true });

export const Specialty =
  (mongoose.models.Specialty as mongoose.Model<InferSchemaType<typeof schema>>) ?? mongoose.model("Specialty", schema);
