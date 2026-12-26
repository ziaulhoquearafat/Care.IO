// Copies every collection and its indexes to a folder, or puts such a copy into an empty database.
//   npm run backup -- backups/2026-12-26
//   npm run restore -- backups/2026-12-26
// A backup holds patients' details and prescriptions: keep it somewhere private, never in git.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";

const [mode, folder] = process.argv.slice(2);
const uri = process.env.MONGO_URI;
const name = process.env.MONGO_DB ?? "care-io-clinic";
if (!["out", "in"].includes(mode) || !folder || !uri) {
  console.error(uri ? "Usage: npm run backup -- <folder>   or   npm run restore -- <folder>" : "MONGO_URI is missing from .env.");
  process.exit(1);
}
const { EJSON } = mongoose.mongo.BSON;
try {
  await mongoose.connect(uri, { dbName: name, serverSelectionTimeoutMS: 8000, autoIndex: false });
  const db = mongoose.connection.db;
  if (mode === "out") {
    await mkdir(folder, { recursive: true, mode: 0o700 });
    for (const { name: collection, type } of await db.listCollections().toArray()) {
      if (type !== "collection") continue;
      const docs = await db.collection(collection).find().toArray();
      const indexes = (await db.collection(collection).indexes()).filter((i) => i.name !== "_id_");
      // shortcut: each collection is held in memory, use mongodump once one passes a few hundred MB.
      await writeFile(path.join(folder, `${collection}.json`), EJSON.stringify({ docs, indexes }, { relaxed: false }), { mode: 0o600 });
      console.log(`${collection}: ${docs.length}`);
    }
  } else {
    // Never written over what is there.
    if ((await db.listCollections().toArray()).length) throw new Error(`The database "${name}" isn’t empty. Set MONGO_DB to a new name.`);
    for (const file of (await readdir(folder)).filter((f) => f.endsWith(".json"))) {
      const { docs, indexes } = EJSON.parse(await readFile(path.join(folder, file), "utf8"), { relaxed: false });
      const collection = await db.createCollection(file.slice(0, -5));
      if (docs.length) await collection.insertMany(docs);
      if (indexes.length) await collection.createIndexes(indexes.map((i) => Object.fromEntries(Object.entries(i).filter(([k]) => k !== "v" && k !== "ns"))));
      console.log(`${file.slice(0, -5)}: ${docs.length}`);
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
