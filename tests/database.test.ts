// Runs only against a real MongoDB with transactions (a replica set), given as TEST_MONGO_URI.
// It empties the "care-io-test" database there, and nothing else.
import { createHash, createHmac } from "node:crypto";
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

  it("booking: twenty at once get one time, and money and time rules hold", async () => {
    const visits = await import("@/server/appointments");
    const { publicDoctors } = await import("@/server/public");
    const { comingDays } = await import("@/lib/slots");
    const { todayKey } = await import("@/lib/time");
    const days = comingDays(todayKey());
    await db().collection("doctors").updateOne(
      { slug: "dr-farzana-rahman" },
      { $set: { schedule: [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, from: 600, to: 720 })), timeOff: [], fee: 1000 } },
    );
    await db().collection("limits").deleteMany({});
    await make("patient@x.test", "patient");
    await as("patient@x.test");
    const ask = { who: "me", name: "", age: "", relation: "", phone: "", why: "Fever" };
    const slug = "dr-farzana-rahman";

    const results = await Promise.all(Array.from({ length: 20 }, () => visits.book(slug, { ...ask, day: days[1], minute: 600 })));
    expect(results.filter((r) => "id" in r)).toHaveLength(1);
    expect(results.filter((r) => "taken" in r)).toHaveLength(19);
    const { id } = results.find((r) => "id" in r) as { id: string };
    const free = async () => (await publicDoctors({ slug }))[0].days[1].times;
    expect(await free()).not.toContain(600);
    await db().collection("limits").deleteMany({}); // the hourly limit on bookings is used up
    expect(await visits.book(slug, { ...ask, day: days[1], minute: 610 })).toEqual({ taken: true }); // not a time they sit

    // Someone else sees nothing of it.
    await make("stranger@x.test", "patient");
    await as("stranger@x.test");
    expect(await visits.myVisit(id)).toBeNull();
    expect(await visits.cancelMine(id)).toBe(false);
    expect(await visits.moveMine(id, days[2], 600)).toBe("no");
    await expect(visits.deskDay(days[1])).rejects.toThrow("404");

    await as("patient@x.test");
    expect(await visits.moveMine(id, days[2], 620)).toBe("moved");
    expect(await free()).toContain(600);
    expect(await visits.moveMine(id, days[3], 600)).toBe("no"); // only once
    expect((await visits.myVisit(id))!.serial).toBe(2);
    expect(await visits.cancelMine(id)).toBe(true);
    expect((await visits.myVisit(id))!.status).toBe("cancelled");

    // Paid at the desk, then cancelled by the clinic: the money is owed back.
    await make("desk@x.test", "desk");
    await as("desk@x.test");
    const walkIn = { doctor: slug, day: days[2], minute: 620, name: "Abdul Karim", phone: "01800000000", age: 60, payNow: "cash" as const };
    expect(await visits.deskBook(walkIn)).toEqual({ serial: 2 }); // the cancelled time is free again
    expect(await visits.deskBook(walkIn)).toEqual({ taken: true });
    const paid = (await visits.deskDay(days[2])).visits.find((v) => v.status === "confirmed")!;
    expect(paid.why).toBe(""); // the desk never reads why someone is coming
    expect((await visits.deskDay(days[2])).cash).toBe(1000);
    await visits.deskCancel(paid.id);
    expect((await visits.deskDay(days[2])).visits.find((v) => v.id === paid.id)!.pay).toBe("refund_pending");

    // Seen at the full fee, so the next visit within 14 days is half.
    await db().collection("appointments").insertOne({ ...(await db().collection("appointments").findOne({ patientName: "Abdul Karim" }))!, _id: new mongoose.Types.ObjectId(), day: todayKey(), startAt: new Date(), status: "completed", halfFrom: null, active: false });
    expect(await visits.deskBook({ ...walkIn, minute: 640, payNow: "later" as never })).toEqual({ serial: 3 });
    expect((await visits.deskDay(days[2])).visits.find((v) => v.minute === 640)!.fee).toBe(500);

    // A break cancels what was booked in it.
    await as("doc@x.test");
    expect(await visits.bookedDuring(days[2], days[2])).toBe(1);
    await visits.cancelDuring(days[2], days[2]);
    expect(await visits.bookedDuring(days[2], days[2])).toBe(0);
  }, 30_000);

  it("online payment: holds the time, trusts only checked money, once, and returns the rest", async () => {
    const visits = await import("@/server/appointments");
    const payments = await import("@/server/payments");
    const { publicDoctors } = await import("@/server/public");
    const { comingDays } = await import("@/lib/slots");
    const { todayKey } = await import("@/lib/time");
    const day = comingDays(todayKey())[4];
    const slug = "dr-farzana-rahman";
    await db().collection("limits").deleteMany({});
    process.env.STRIPE_SECRET_KEY = "sk_test_not_real";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
    const real = globalThis.fetch;
    let broken = false;
    globalThis.fetch = (async () => (broken ? new Response("{}", { status: 500 }) : Response.json({ url: "https://checkout.stripe.test/pay" }))) as typeof fetch;
    const ask = { who: "me", name: "", age: "", relation: "", phone: "", why: "", day, pay: "stripe" as const };
    const row = (minute: number) => db().collection("appointments").findOne({ day, minute }, { sort: { createdAt: -1 } });
    const attempt = async (id: unknown) => (await db().collection("payments").find({ appointmentId: id }).toArray()).at(-1)!;
    const free = async () => (await publicDoctors({ slug }))[0].days.find((d) => d.key === day)!.times;
    const lapse = (id: unknown) => db().collection("appointments").updateOne({ _id: id as never }, { $set: { holdUntil: new Date(Date.now() - 1000) } });
    const stripeSays = (tranId: string, amount: number) => {
      const payload = JSON.stringify({ type: "checkout.session.completed", data: { object: { client_reference_id: tranId, payment_status: "paid", amount_total: amount, currency: "bdt", payment_intent: "pi_1" } } });
      const t = Math.floor(Date.now() / 1000);
      const sign = createHmac("sha256", "whsec_test").update(`${t}.${payload}`).digest("hex");
      return payments.stripeEvent(payload, `t=${t},v1=${sign}`);
    };
    try {
      await as("patient@x.test");
      broken = true;
      expect(await visits.book(slug, { ...ask, minute: 600 })).toHaveProperty("refused");
      expect(await free()).toContain(600); // a gateway that fails leaves nothing held
      broken = false;

      expect(await visits.book(slug, { ...ask, minute: 600 })).toEqual({ url: "https://checkout.stripe.test/pay" });
      expect(await free()).not.toContain(600);
      const first = (await row(600))!;
      expect(first).toMatchObject({ status: "pending_payment", pay: "unpaid" });
      const paid = await attempt(first._id);
      expect(await payments.stripeEvent("{}", "t=1,v1=" + "0".repeat(64))).toBe(false);

      // The same news twice, together: one payment, one confirmation, one email.
      const before = world.mail.length;
      await Promise.all([stripeSays(paid.tranId, paid.amount), stripeSays(paid.tranId, paid.amount)]);
      await stripeSays(paid.tranId, paid.amount);
      expect(await row(600)).toMatchObject({ status: "confirmed", pay: "paid", method: "stripe" });
      expect((await attempt(first._id)).status).toBe("paid");
      expect(world.mail.length - before).toBe(1);

      // The wrong amount never confirms; the money is listed to go back.
      await visits.book(slug, { ...ask, minute: 620 });
      const short = await attempt((await row(620))!._id);
      await stripeSays(short.tranId, 100);
      expect(await row(620)).toMatchObject({ status: "pending_payment", pay: "unpaid" });
      expect((await attempt(short.appointmentId)).status).toBe("refund_pending");

      // Money after the hold ran out: taken back if nobody else has the time.
      await visits.book(slug, { ...ask, minute: 640 });
      const late = (await row(640))!;
      await lapse(late._id);
      expect(await free()).toContain(640);
      await stripeSays((await attempt(late._id)).tranId, late.fee * 100);
      expect(await row(640)).toMatchObject({ status: "confirmed", pay: "paid" });

      // ...and listed to go back if someone else booked it meanwhile.
      await visits.book(slug, { ...ask, minute: 660 });
      const slow = (await row(660))!;
      await lapse(slow._id);
      await as("stranger@x.test");
      expect(await visits.book(slug, { ...ask, pay: "desk", minute: 660 })).toHaveProperty("id");
      await stripeSays((await attempt(slow._id)).tranId, slow.fee * 100);
      expect((await db().collection("appointments").findOne({ _id: slow._id }))!.status).toBe("expired");
      expect((await attempt(slow._id)).status).toBe("refund_pending");

      // Cancelling a paid visit in time puts it on the admin's list, and only the admin can close it.
      await as("patient@x.test");
      expect(await visits.cancelMine(String(first._id))).toBe(true);
      expect((await attempt(first._id)).status).toBe("refund_pending");
      await expect(payments.refundList()).rejects.toThrow("404");
      await as("admin@x.test");
      const due = await payments.refundList();
      expect(due).toHaveLength(4); // the fourth is the desk cash cancelled in the test above
      for (const r of due) await payments.markRefunded(r.id);
      expect(await payments.refundList()).toHaveLength(0);
      expect((await db().collection("appointments").findOne({ _id: first._id }))!.pay).toBe("refunded");
    } finally {
      globalThis.fetch = real;
      delete process.env.STRIPE_SECRET_KEY;
    }
  }, 30_000);

  it("prescriptions: only the writing doctor and the patient can ever read one", async () => {
    const visits = await import("@/server/appointments");
    const rx = await import("@/server/prescriptions");
    const { rxForm } = await import("@/lib/validation");
    const { todayKey } = await import("@/lib/time");
    const patient = await db().collection("user").findOne({ email: "patient@x.test" });
    const doctor = await db().collection("doctors").findOne({ slug: "dr-farzana-rahman" });
    const visit = async (status: string, more = {}) => String((await db().collection("appointments").insertOne({
      doctorId: doctor!._id, day: todayKey(), minute: 900, startAt: new Date(), serial: 9, patientUserId: String(patient!._id), patientEmail: "patient@x.test",
      patientName: "Rx Person", phone: "01700000001", fee: 1000, status, active: false, pay: "unpaid", source: "online", ...more,
    })).insertedId);
    const paper = rxForm.parse({ found: "Secret finding", meds: [{ name: "Napa 500", morning: "1", noon: "0", night: "1", food: "after", days: "5" }], tests: "", advice: "", back: "" });
    expect(rxForm.safeParse({ ...paper, found: "", meds: [], advice: "" }).success).toBe(false);
    expect(rxForm.safeParse({ ...paper, meds: [{ ...paper.meds[0], morning: "0", night: "0" }] }).success).toBe(false);

    await as("doc@x.test");
    expect(await rx.sign(await visit("confirmed"), paper)).toBe(false); // not seen yet
    const id = await visit("checked_in");
    const before = world.mail.length;
    expect(await Promise.all([rx.sign(id, paper), rx.sign(id, paper)])).toEqual([true, true]);
    expect(await db().collection("prescriptions").countDocuments({})).toBe(1);
    expect(world.mail.length - before).toBe(1);
    expect((await db().collection("appointments").findOne({ _id: new mongoose.Types.ObjectId(id) }))!.status).toBe("completed");
    expect((await rx.doctorVisit(id))!.paper!.found).toBe("Secret finding");
    expect((await rx.myPatients("rx"))![0].visits[0]).toMatchObject({ id, written: true });

    // Put right the same day; not afterwards.
    expect(await rx.sign(id, { ...paper, advice: "Rest" })).toBe(true);
    expect((await rx.doctorVisit(id))!.paper).toMatchObject({ advice: "Rest", corrected: true });
    await db().collection("prescriptions").updateOne({}, { $set: { signedAt: new Date(Date.now() - 2 * 86_400_000) } });
    expect(await rx.sign(id, paper)).toBe(false);
    expect((await rx.doctorVisit(id))!.canWrite).toBe(false);

    await as("patient@x.test");
    expect(await rx.myPrescriptions()).toHaveLength(1);
    expect(JSON.stringify(await visits.myVisits())).not.toContain("Secret finding");
    await expect(rx.sign(id, paper)).rejects.toThrow("404");

    await as("stranger@x.test");
    expect(await rx.myPrescriptions()).toHaveLength(0);

    // Another doctor gets nothing, and staff are turned away.
    await make("doc2@x.test", "doctor");
    await db().collection("doctors").insertOne({ ...doctor!, _id: new mongoose.Types.ObjectId(), userId: String((await db().collection("user").findOne({ email: "doc2@x.test" }))!._id), slug: "dr-other", bmdcNo: "A-99999" });
    await as("doc2@x.test");
    expect(await rx.doctorVisit(id)).toBeNull();
    expect(await rx.sign(id, paper)).toBe(false);
    expect(await rx.myPatients("")).toHaveLength(0);
    for (const staff of ["admin@x.test", "desk@x.test"]) {
      await as(staff);
      await expect(rx.doctorVisit(id)).rejects.toThrow("404");
      await expect(rx.myPrescriptions()).rejects.toThrow("404");
      await expect(rx.myPatients("")).rejects.toThrow("404");
      expect(JSON.stringify(await visits.deskDay(todayKey()))).not.toContain("Secret finding");
    }
  }, 30_000);

  it("reviews, the audit log, reminders, blocking and switching a doctor off", async () => {
    const reviews = await import("@/server/reviews");
    const users = await import("@/server/users");
    const doctors = await import("@/server/doctors");
    const reports = await import("@/server/reports");
    const { listLog } = await import("@/server/log");
    const { publicDoctors } = await import("@/server/public");
    const { sendReminders } = await import("@/server/reminders");
    const { comingDays } = await import("@/lib/slots");
    const { todayKey } = await import("@/lib/time");
    const patient = String((await db().collection("user").findOne({ email: "patient@x.test" }))!._id);
    const doctor = (await db().collection("doctors").findOne({ slug: "dr-farzana-rahman" }))!;
    const visit = async (status: string, day: string) => String((await db().collection("appointments").insertOne({
      doctorId: doctor._id, day, minute: 960, startAt: new Date(), serial: 3, patientUserId: patient, patientEmail: "patient@x.test",
      patientName: "Rehana", phone: "01700000002", fee: 1000, status, active: false, pay: "unpaid", source: "online",
    })).insertedId);

    // One review per finished visit of your own.
    await as("patient@x.test");
    const done = await visit("completed", todayKey());
    expect(await reviews.writeReview(await visit("confirmed", todayKey()), 5, "")).toBe(false);
    await Promise.all([reviews.writeReview(done, 2, "Long wait"), reviews.writeReview(done, 5, "Again")]);
    expect(await db().collection("reviews").countDocuments({})).toBe(1);
    await as("stranger@x.test");
    expect(await reviews.writeReview(await visit("completed", todayKey()), 1, "Not mine")).toBe(false);
    const shown = await reviews.publicReviews("dr-farzana-rahman");
    expect(shown.count).toBe(1);
    expect(JSON.stringify(shown)).not.toContain(patient);

    // A doctor can report; only an admin can hide.
    await as("doc@x.test");
    const [mine] = await reviews.doctorReviews();
    await reviews.reportReview(mine.id, "Not about the visit");
    await expect(reviews.judgeReview(mine.id, "Not about the visit")).rejects.toThrow("404");
    await as("admin@x.test");
    expect(await reviews.reportedReviews()).toBe(1);
    await reviews.judgeReview(mine.id, "Not about the visit");
    expect((await reviews.publicReviews("dr-farzana-rahman")).count).toBe(0);
    expect((await listLog("site", "review"))[0].detail).toBe("Not about the visit");
    expect((await reports.clinicReport()).today.seen).toBeGreaterThan(0);

    // Tomorrow's visits are reminded once, however often the job runs, and a failed one is tried again.
    const tomorrow = await visit("confirmed", comingDays(todayKey())[0]);
    await db().collection("appointments").updateMany({ day: comingDays(todayKey())[0], _id: { $ne: new mongoose.Types.ObjectId(tomorrow) } }, { $set: { remindedAt: new Date() } });
    const before = world.mail.length;
    const runs = await Promise.all([sendReminders(), sendReminders()]);
    expect(runs[0].sent + runs[1].sent).toBe(1);
    expect(world.mail.length - before).toBe(1);
    const { GET } = await import("@/app/api/cron/reminders/route");
    expect((await GET(new Request("http://x/api/cron/reminders"))).status).toBe(401);
    process.env.CRON_SECRET = "for-the-test";
    expect((await GET(new Request("http://x", { headers: { authorization: "Bearer wrong" } }))).status).toBe(401);
    expect(await (await GET(new Request("http://x", { headers: { authorization: "Bearer for-the-test" } }))).json()).toEqual({ sent: 0, failed: 0 });

    // Switched off: gone from the site. Switched on: back.
    const listed = async () => (await publicDoctors({ slug: "dr-farzana-rahman" })).length;
    await db().collection("doctors").updateOne({ _id: doctor._id }, { $set: { schedule: [{ day: 6, from: 600, to: 720 }] } });
    await doctors.switchDoctor(String(doctor._id), false);
    expect(await listed()).toBe(0);
    await doctors.switchDoctor(String(doctor._id), true);
    expect(await listed()).toBe(1);

    // Blocking signs them out at once and keeps them out. Nobody blocks themselves.
    await as("patient@x.test");
    const theirs = new Map(world.cookies);
    await as("admin@x.test");
    await users.blockUser(patient, true);
    await users.blockUser(String((await db().collection("user").findOne({ email: "admin@x.test" }))!._id), true);
    expect((await users.listUsers("patient@"))[0].blocked).toBe(true);
    const { getUser } = await import("@/server/auth");
    world.cookies.clear();
    for (const [k, v] of theirs) world.cookies.set(k, v);
    expect(await getUser()).toBeNull();
    world.cookies.clear();
    const refused = await (await lib()).auth.signIn(null, {}, form({ email: "patient@x.test", password: PASSWORD }));
    expect(refused.problem?.title).toBe("This account is blocked");
    await as("admin@x.test");
    await users.blockUser(patient, false);
    await as("patient@x.test");
    expect(await getUser()).not.toBeNull();
    expect((await db().collection("logs").find({}).toArray()).length).toBeGreaterThan(3);
  }, 30_000);

  it("a patient changes their details and password", async () => {
    const settings = await import("@/app/patient/settings/actions");
    const { getUser } = await import("@/server/auth");
    await make("settings@x.test", "patient");
    await as("settings@x.test");
    const other = new Map(world.cookies);
    await as("settings@x.test");
    expect((await settings.saveProfile({}, form({ name: "New Name", phone: "+880 1812-345678" }))).done).toBe("Saved");
    expect((await db().collection("user").findOne({ email: "settings@x.test" }))).toMatchObject({ name: "New Name", phone: "01812345678", role: "patient" });
    const next = { password: "a different long one", again: "a different long one" };
    expect((await settings.changePassword({}, form({ current: "wrong password here", ...next }))).errors?.current).toBeTruthy();
    expect((await settings.changePassword({}, form({ current: PASSWORD, ...next }))).done).toBe("Changed");
    // The other device is signed out.
    world.cookies.clear();
    for (const [k, v] of other) world.cookies.set(k, v);
    expect(await getUser()).toBeNull();
  }, 30_000);

  it("a backup restores into an empty database, indexes and all, and never over a full one", async () => {
    const { execFileSync } = await import("node:child_process");
    const { mkdtempSync, rmSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const folder = mkdtempSync(`${tmpdir()}/careio-backup-`);
    const run = (mode: string, database: string) =>
      execFileSync("node", ["scripts/backup.mjs", mode, folder], { env: { ...process.env, MONGO_URI: uri, MONGO_DB: database }, stdio: "pipe" });
    const restored = mongoose.connection.useDb("care-io-restore").db!;
    try {
      await restored.dropDatabase();
      run("out", "care-io-test");
      run("in", "care-io-restore");
      for (const name of ["user", "appointments", "prescriptions", "payments"]) {
        expect(await restored.collection(name).find().sort({ _id: 1 }).toArray()).toEqual(await db().collection(name).find().sort({ _id: 1 }).toArray());
      }
      expect((await restored.collection("appointments").indexes()).find((i) => i.unique)?.partialFilterExpression).toEqual({ active: true });
      expect(() => run("in", "care-io-restore")).toThrow();
    } finally {
      await restored.dropDatabase();
      rmSync(folder, { recursive: true, force: true });
    }
  }, 30_000);
});
