import "server-only";
import { dbConnect } from "@/lib/dbConnect";

let indexed: Promise<unknown> | undefined;

async function database() {
  const { connection } = await dbConnect();
  const db = connection.db!;
  // MongoDB clears out the finished waits by itself.
  indexed ??= db.collection("limits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch((error) => {
    indexed = undefined; // the next request tries again
    throw error;
  });
  await indexed;
  return db;
}

type Limit = { _id: string; count: number; expiresAt: Date };

/**
 * Counts one try and says whether it's allowed. Kept in the database because Vercel runs many copies of the site.
 * The try that reaches `max` starts the wait again, so a lock always lasts the full time.
 */
export async function hit(key: string, max: number, seconds: number) {
  const db = await database();
  const now = new Date();
  const later = new Date(now.getTime() + seconds * 1000);
  const running = { $gt: ["$expiresAt", now] };
  const limit = await db.collection<Limit>("limits").findOneAndUpdate(
    { _id: key },
    [
      {
        $set: {
          count: { $cond: [running, { $add: ["$count", 1] }, 1] },
          expiresAt: {
            $cond: [{ $and: [running, { $ne: [{ $add: ["$count", 1] }, max] }] }, "$expiresAt", later],
          },
        },
      },
    ],
    { upsert: true, returnDocument: "after" },
  );
  const count = limit?.count ?? 1;
  return { ok: count <= max, left: Math.max(0, max - count) };
}

export async function forget(key: string) {
  const db = await database();
  await db.collection<Limit>("limits").deleteOne({ _id: key });
}
