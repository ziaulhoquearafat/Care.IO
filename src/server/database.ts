import "server-only";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { dbConnect } from "@/lib/dbConnect";

async function database() {
  const { connection } = await dbConnect();
  return { client: connection.getClient(), db: connection.db! };
}

type Limit = { _id: string; count: number; expiresAt: Date };

/** The login library doesn't make indexes on MongoDB. Without the first one, two sign-ups at once make two accounts. */
export async function authDatabase() {
  const { client, db } = await database();
  await Promise.all([
    db.collection("user").createIndex({ email: 1 }, { unique: true }),
    db.collection("session").createIndex({ token: 1 }, { unique: true }),
    db.collection("session").createIndex({ userId: 1 }),
    db.collection("account").createIndex({ userId: 1 }),
    db.collection("verification").createIndex({ identifier: 1 }),
    db.collection("limits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
  return mongodbAdapter(db, { client });
}

/**
 * Counts one try and says whether it's allowed. Kept in the database because Vercel runs many copies of the site.
 * The try that reaches `max` starts the wait again, so a lock always lasts the full time.
 */
export async function hit(key: string, max: number, seconds: number) {
  const { db } = await database();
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
  const { db } = await database();
  await db.collection<Limit>("limits").deleteOne({ _id: key });
}
