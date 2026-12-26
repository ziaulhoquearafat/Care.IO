// Runs only against a real MongoDB with transactions (a replica set), given as TEST_MONGO_URI.
// It empties the "care-io-test" database there, and nothing else.
import { createHash } from "node:crypto";
import mongoose from "mongoose";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { world } from "./world";

const uri = process.env.TEST_MONGO_URI;
vi.hoisted(() => {
  process.env.MONGO_DB = "care-io-test";
  process.env.MONGO_URI = process.env.TEST_MONGO_URI;
  process.env.CLOUDINARY_CLOUD_NAME = "demo";
  process.env.CLOUDINARY_API_KEY = "key";
  process.env.CLOUDINARY_API_SECRET = "not-a-real-secret";
});
vi.unmock("@/server/database");

describe.skipIf(!uri)("on a real database", () => {
  const PASSWORD = "three words here";
  const lib = async () => ({
    auth: await import("@/app/(auth)/actions"),
    doctors: await import("@/server/doctors"),
    specialties: await import("@/server/specialties"),
    database: await import("@/server/database"),
  });
  const form = (fields: Record<string, string>) => {
    const data = new FormData();
    for (const [key, value] of Object.entries(fields)) data.set(key, value);
    return data;
  };
  const db = () => mongoose.connection.db!;
  const signUp = async (email: string) =>
    (await lib()).auth.register({}, form({ name: "Farzana Rahman", phone: "01712345678", email, password: PASSWORD, agree: "on" }));
  const token = (to: string) => world.mail.findLast((m) => m.to === to)!.link.split("token=")[1];
  const make = async (email: string, role: string) => {
    await signUp(email);
    await (await (await import("@/server/auth")).getAuth()).api.verifyEmail({ query: { token: token(email) } });
    await db().collection("user").updateOne({ email }, { $set: { role } });
  };
  const as = async (email: string) => {
    world.cookies.clear();
    await (await lib()).auth.signIn(null, {}, form({ email, password: PASSWORD })).catch((e: Error) => {
      if (!e.message.startsWith("redirect")) throw e;
    });
  };
  const upload = async (email: string, kind: string) => {
    const user = await db().collection("user").findOne({ email });
    const public_id = `careio/doctors/${user!._id}/${kind}`;
    const signature = createHash("sha1").update(`public_id=${public_id}&version=1not-a-real-secret`).digest("hex");
    return JSON.stringify({ public_id, version: 1, format: "jpg", signature });
  };
  const application = (specialtyId: string) => ({
    name: "Farzana Rahman", phone: "01712345678", gender: "woman" as const, bmdcNo: "A-12345",
    specialtyId, degrees: "MBBS", years: 9, fee: 1000, sitDays: [6],
  });
  const uploads = async (email: string) => ({
    cert: await upload(email, "cert"), degreeCert: await upload(email, "degreeCert"), photo: await upload(email, "photo"),
  });

  beforeAll(async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await mongoose.connect(uri!, { dbName: "care-io-test" });
    await db().dropDatabase();
    await mongoose.disconnect();
    for (const [email, role] of [["admin@x.test", "admin"], ["doc@x.test", "patient"], ["other@x.test", "patient"]]) await make(email, role);
  }, 30_000);
  afterAll(() => mongoose.disconnect());

  it("two sign-ups at once make one account", async () => {
    await Promise.all([signUp("twice@x.test"), signUp("twice@x.test")]);
    expect(await db().collection("user").countDocuments({ email: "twice@x.test" })).toBe(1);
  });

  it("counts tries that arrive together", async () => {
    const { database } = await lib();
    const tries = await Promise.all(Array.from({ length: 12 }, () => database.hit("together", 5, 60)));
    expect(tries.filter((t) => t.ok)).toHaveLength(5);
  });

  it("specialties: one per name, added hidden, in an order that can change", async () => {
    const { specialties } = await lib();
    await as("admin@x.test");
    expect(await specialties.saveSpecialty({ id: "", name: "Heart", say: "Chest pain" })).toBe(true);
    expect(await specialties.saveSpecialty({ id: "", name: "heart", say: "Again" })).toBe(false);
    await specialties.saveSpecialty({ id: "", name: "Skin", say: "Rash" });
    const [heart, skin] = await specialties.listSpecialties();
    expect(heart).toMatchObject({ name: "Heart", on: false, doctors: 0 });
    await specialties.moveSpecialty(skin.id, -1);
    expect((await specialties.listSpecialties()).map((s) => s.name)).toEqual(["Skin", "Heart"]);
  });

  it("from application to a doctor with hours", async () => {
    const { doctors, specialties } = await lib();
    const [specialty] = await specialties.specialtyOptions();

    await as("doc@x.test");
    const good = await uploads("doc@x.test");
    // Somebody else's upload, or one nobody signed, isn't accepted.
    const forged = { ...good, cert: await upload("other@x.test", "cert"), photo: good.photo.replace(/"signature":"./, '"signature":"z') };
    expect(Object.keys((await doctors.apply(application(specialty.id), forged)).errors!)).toEqual(["cert", "photo"]);
    expect(await doctors.apply(application(specialty.id), good)).toEqual({ errors: null });
    expect(await doctors.apply(application(specialty.id), good)).toEqual({ errors: {} });
    expect(await doctors.paperTicket("cert")).toBeNull(); // no swapping it while it is being read
    await expect(doctors.listApplications()).rejects.toThrow("404");
    await expect(doctors.approve("0".repeat(24))).rejects.toThrow("404");

    await as("other@x.test");
    const theirs = await doctors.apply(application(specialty.id), await uploads("other@x.test"));
    expect(theirs.errors).toHaveProperty("bmdcNo");
    expect(await doctors.myApplication()).toBeNull();

    await as("admin@x.test");
    const [waiting] = await doctors.listApplications();
    expect(waiting).toMatchObject({ name: "Dr. Farzana Rahman", status: "checking" });
    expect(waiting.cert).toContain("type=authenticated");
    expect(await doctors.approve(waiting.id)).toBe(false); // they haven't met yet
    expect(await doctors.decline(waiting.id, "A certificate can’t be read", "")).toBe(true);

    await as("doc@x.test");
    expect((await doctors.myApplication())!.status).toBe("returned");
    expect(await doctors.resendCert(good.cert)).toBe(true);

    await as("admin@x.test");
    const at = new Date(Date.now() + 86_400_000);
    expect(await doctors.offerMeeting(waiting.id, [at])).toBe(true);

    await as("doc@x.test");
    expect(await doctors.pickMeeting(new Date(0).toISOString())).toBe(false);
    expect(await doctors.pickMeeting(at.toISOString())).toBe(true);
    await expect(doctors.saveProfile({ bio: "", fee: 1 })).rejects.toThrow("404");

    await as("admin@x.test");
    expect(await doctors.approve(waiting.id)).toBe(true);
    expect(await doctors.approve(waiting.id)).toBe(false);
    expect(await doctors.decline(waiting.id, "BMDC number doesn’t match", "")).toBe(false);
    expect((await specialties.listSpecialties()).find((s) => s.id === specialty.id)!.doctors).toBe(1);

    await as("doc@x.test");
    await doctors.saveSchedule([{ day: 6, from: 600, to: 780 }]);
    await doctors.saveProfile({ bio: "Evenings.", fee: 1200 });
    await doctors.addTimeOff({ from: "2099-01-01", to: "2099-01-03" });
    await doctors.addTimeOff({ from: "2000-01-01", to: "2000-01-02" });
    const mine = (await doctors.myPractice())!;
    expect(mine).toMatchObject({ fee: 1200, bio: "Evenings.", schedule: [{ day: 6, from: 600, to: 780 }] });
    expect(mine.timeOff).toMatchObject([{ from: "2099-01-01" }]); // past breaks aren't listed
    // Anyone can see the page, and only what's meant to be seen.
    world.cookies.clear();
    const { publicDoctors, publicSpecialties } = await import("@/server/public");
    const [page] = await publicDoctors();
    expect(page).toMatchObject({ slug: "dr-farzana-rahman", fee: 1200, bmdcNo: "A-12345" });
    expect(page.days.flatMap((d) => d.times).length).toBeGreaterThan(0);
    for (const secret of ["doc@x.test", "01712345678", "/cert", "degreeCert", "userId"]) expect(JSON.stringify(page)).not.toContain(secret);
    expect(await publicSpecialties()).toEqual([]); // neither is switched on yet
    await as("doc@x.test");

    await doctors.removeTimeOff(mine.timeOff[0].id);
    expect((await doctors.myPractice())!.timeOff).toEqual([]);
    expect(await doctors.paperTicket("cert")).toBeNull();
  });

  it("a declined doctor can apply again", async () => {
    const { doctors, specialties } = await lib();
    const [specialty] = await specialties.specialtyOptions();
    const mine = { ...application(specialty.id), bmdcNo: "B-999" };
    await as("other@x.test");
    await doctors.apply(mine, await uploads("other@x.test"));
    await as("admin@x.test");
    const [waiting] = await doctors.listApplications();
    await doctors.decline(waiting.id, "No room for this specialty now", "Try in spring.");
    await as("other@x.test");
    expect(await doctors.myApplication()).toMatchObject({ status: "declined", note: "Try in spring." });
    expect(await doctors.apply(mine, await uploads("other@x.test"))).toEqual({ errors: null });
    expect(await doctors.myApplication()).toMatchObject({ status: "checking", reason: "" });
    // Same name as the first doctor, so a different address.
    // Not approved, so not on the site.
    expect((await (await import("@/server/public")).publicDoctors()).map((d) => d.slug)).toEqual(["dr-farzana-rahman"]);
    const slugs = await db().collection("doctors").distinct("slug");
    expect(new Set(slugs).size).toBe(2);
  });
});
