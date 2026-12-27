import { type Browser, expect, type Page, test } from "@playwright/test";
import mongoose from "mongoose";

// The whole path of one visit: sign up, book, check in, prescribe, read.
const uri = process.env.E2E_MONGO_URI;
const PASSWORD = "three words here";
const db = () => mongoose.connection.db!;

test.skip(!uri, "Set E2E_MONGO_URI to a throwaway MongoDB with transactions.");

test.beforeAll(async () => {
  await mongoose.connect(uri!, { dbName: "care-io-e2e" });
  await db().dropDatabase();
});
test.afterAll(() => mongoose.disconnect());

async function account(browser: Browser, email: string, name: string, role: string) {
  const page = await (await browser.newContext()).newPage();
  await page.route("**/res.cloudinary.com/**", (route) => route.abort());
  await page.goto("/register");
  await page.getByLabel("Your name").fill(name);
  await page.getByLabel("Mobile number").fill("01712345678");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect.poll(async () => await db().collection("users").countDocuments({ email })).toBe(1);
  await page.waitForURL("**/login?new=1");
  await expect(page.getByText("Your account is ready")).toBeVisible();
  await db().collection("users").updateOne({ email }, { $set: { role } });
  return page;
}

async function signIn(page: Page, email: string, home: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL(`**${home}`);
}

test("a patient books, the desk checks them in, the doctor prescribes", async ({ browser }) => {
  const patient = await account(browser, "patient@e2e.test", "Ayesha Karim", "patient");
  const desk = await account(browser, "desk@e2e.test", "Nadia Islam", "desk");
  const doctor = await account(browser, "doctor@e2e.test", "Farhana Islam", "doctor");

  const doctorId = String((await db().collection("users").findOne({ email: "doctor@e2e.test" }))!._id);
  const specialtyId = (await db().collection("specialties").insertOne({ name: "Medicine", say: "Fever", slug: "medicine", on: true, order: 1 })).insertedId;
  const paper = { publicId: "x", version: 1, format: "jpg" };
  await db().collection("doctors").insertOne({
    userId: doctorId, status: "approved", slug: "dr-farhana-islam", name: "Dr. Farhana Islam", email: "doctor@e2e.test", phone: "01700000000",
    gender: "woman", bmdcNo: "A-00001", specialtyId, degrees: "MBBS", years: 9, fee: 800, cert: paper, degreeCert: paper, photo: paper,
    // Every day, all day, so there is a free time whenever this runs.
    schedule: [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, from: 0, to: 1440 })), timeOff: [],
  });

  await signIn(patient, "patient@e2e.test", "/patient");
  await patient.goto("/doctors/dr-farhana-islam");
  await patient.getByRole("group", { name: /times$/ }).first().getByRole("button").first().click();
  await patient.getByRole("link", { name: /^Book .*day/ }).click();
  await patient.getByRole("button", { name: "Confirm my visit" }).click();
  await patient.waitForURL("**/book/ticket/**");

  // Booking opens from tomorrow; move it to today so the desk can check them in.
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  await db().collection("appointments").updateOne({}, { $set: { day: today } });

  await signIn(desk, "desk@e2e.test", "/desk");
  await desk.getByRole("button", { name: /Check in/ }).click();
  await expect.poll(async () => (await db().collection("appointments").findOne({}))!.status).toBe("checked_in");

  await signIn(doctor, "doctor@e2e.test", "/doctor");
  await doctor.getByRole("link", { name: "Prescription, Ayesha Karim" }).click();
  await doctor.getByLabel("What you found").fill("Throat red, chest clear.");
  await doctor.getByLabel("Medicine 1, name and strength").fill("Paracetamol 500 mg");
  await doctor.getByRole("button", { name: "Sign and finish" }).click();
  await expect(doctor.getByText("The patient can read it now.")).toBeVisible();

  await patient.goto("/patient/prescriptions");
  await expect(patient.getByText("Paracetamol 500 mg")).toBeVisible();
  await patient.goto("/patient/visits");
  await expect(patient.getByRole("button", { name: /^Review, / })).toBeVisible();
});

test("signing in and out", async ({ browser }) => {
  const page = await account(browser, "door@e2e.test", "Rehana Begum", "patient");
  const session = async () => (await page.context().cookies()).find((c) => c.name === "careio_session");

  // Sent to sign in, and back to the same page afterwards.
  await page.goto("/patient/visits");
  await page.waitForURL("**/login?next=%2Fpatient%2Fvisits");
  await expect(page.getByText("Forgot your password")).toHaveCount(0);
  await page.getByLabel("Email").fill("door@e2e.test");
  await page.getByLabel("Password", { exact: true }).fill("not the password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByText("That email and password don’t match")).toBeVisible();
  expect(await session()).toBeUndefined();
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL("**/patient/visits");
  expect(await session()).toMatchObject({ httpOnly: true, sameSite: "Lax" });
  expect((await session())!.value.split(".")).toHaveLength(3);

  // Someone else's side isn't there for them, and the old pages are gone.
  expect((await page.goto("/admin"))!.status()).toBe(404);
  expect((await page.goto("/forgot-password"))!.status()).toBe(404);

  await page.goto("/patient");
  await page.getByRole("button", { name: "Sign out" }).first().click();
  await page.waitForURL("**/login");
  expect(await session()).toBeUndefined();
  await page.goto("/patient");
  await page.waitForURL("**/login?next=%2Fpatient");
});

test("an admin adds front desk staff", async ({ browser }) => {
  const admin = await account(browser, "boss@e2e.test", "Kamal Hossain", "admin");
  await signIn(admin, "boss@e2e.test", "/admin");
  await admin.goto("/admin/users");
  await admin.getByRole("button", { name: "Add staff" }).click();
  await admin.getByLabel("Name").fill("Tania Akter");
  await admin.getByRole("dialog").getByLabel("Email").fill("tania@e2e.test");
  await admin.getByRole("dialog").getByLabel("Password").fill(PASSWORD);
  await admin.getByRole("button", { name: "Add", exact: true }).click();
  await expect(admin.getByText("Tania Akter can sign in now")).toBeVisible();

  const desk = await (await browser.newContext()).newPage();
  await signIn(desk, "tania@e2e.test", "/desk");
});
