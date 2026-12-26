import "server-only";
import type { LogDoc, LogKind } from "@/models/log";
import { requireRole } from "./auth";
import { models } from "./models";

/** Call after the change is made. A failed write is shouted about, and doesn't undo what already happened. */
export async function record(by: { id: string; name: string }, kind: LogKind, text: string, detail = "") {
  try {
    await (await models()).Log.create({ userId: by.id, who: by.name, kind, text, detail });
  } catch (error) {
    console.error("[audit]", text, error instanceof Error ? error.message : "failed");
  }
}

export async function listLog(kind: string, search: string) {
  await requireRole("admin");
  const { Log } = await models();
  const words = search.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // shortcut: the newest 200, add pages when someone needs to look further back.
  const rows = await Log.find({
    ...(["money", "people", "visits", "site"].includes(kind) && { kind }),
    ...(words && { $or: [{ who: new RegExp(words, "i") }, { text: new RegExp(words, "i") }, { detail: new RegExp(words, "i") }] }),
  }).sort({ createdAt: -1 }).limit(200).lean<(LogDoc & { _id: unknown; createdAt: Date })[]>();
  return rows.map((r) => ({ id: String(r._id), at: r.createdAt, who: r.who, text: r.text, detail: r.detail ?? "" }));
}
