import mongoose, { type InferSchemaType, Schema } from "mongoose";

export const logKinds = { money: "Money", people: "People", visits: "Visits", site: "Site" } as const;
export type LogKind = keyof typeof logKinds;

// Only ever added to. Nothing in the app changes or removes an entry, and no health details go in one.
const schema = new Schema(
  {
    userId: { type: String, required: true },
    who: { type: String, required: true },
    kind: { type: String, enum: Object.keys(logKinds), required: true },
    text: { type: String, required: true },
    detail: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
schema.index({ createdAt: -1 });

export type LogDoc = InferSchemaType<typeof schema>;
export const Log = (mongoose.models.Log as mongoose.Model<LogDoc>) ?? mongoose.model("Log", schema);
