import mongoose from "mongoose";

// The old caregiving site used the database named in MONGO_URI. This name wins over it, so old data is never touched.
// Tests set MONGO_DB so they can empty a database of their own.
const DB_NAME = process.env.MONGO_DB ?? "care-io-clinic";

// Kept on global so hot reload and warm serverless calls reuse one connection.
const cache = globalThis as typeof globalThis & {
  mongoosePromise?: Promise<typeof mongoose>;
};

export function dbConnect() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is missing. Copy .env.example to .env and fill it in.");

  cache.mongoosePromise ??= mongoose
    .connect(uri, { dbName: DB_NAME, bufferCommands: false, serverSelectionTimeoutMS: 8000 })
    .catch((error) => {
      // Forget the failed attempt, so the next request tries again.
      cache.mongoosePromise = undefined;
      throw error;
    });
  return cache.mongoosePromise;
}
