// Turns an existing account into an admin. Only the first admin needs this; admins invite the rest on /admin/users.
//   npm run make-admin -- you@example.com
import mongoose from "mongoose";

const email = process.argv[2]?.trim().toLowerCase();
const uri = process.env.MONGO_URI;
if (!email?.includes("@") || !uri) {
  console.error(uri ? "Usage: npm run make-admin -- you@example.com" : "MONGO_URI is missing from .env.");
  process.exit(1);
}
try {
  // The same database name as src/lib/dbConnect.ts.
  await mongoose.connect(uri, { dbName: "care-io-clinic", serverSelectionTimeoutMS: 8000 });
  const users = mongoose.connection.collection("user");
  const user = await users.findOne({ email });
  if (!user) throw new Error("No account uses that email. Make one on /register first.");
  if (!user.emailVerified) throw new Error("That email isn't confirmed yet. Open the link we sent to it first.");
  await users.updateOne({ _id: user._id }, { $set: { role: "admin", updatedAt: new Date() } });
  console.log(`${email} is an admin now (it was: ${user.role}).`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
