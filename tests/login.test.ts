import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { forgotPassword, register, resetPassword, signIn, signOut } from "@/app/(auth)/actions";
import { invite } from "@/app/admin/users/actions";
import { homes, landing } from "@/lib/landing";
import { getAuth, getUser, requireRole } from "@/server/auth";
import { inviteStaff, listUsers } from "@/server/users";
import type { Role } from "@/components/dashboard/menus";
import { world } from "./world";

// No MongoDB here: the doctor pages see empty lists. tests/database.test.ts covers what's in them.
vi.mock("@/server/models", () => {
  const empty: Record<string, unknown> = {};
  Object.assign(empty, { sort: () => empty, limit: () => empty, lean: async () => [] });
  const one = { sort: () => one, lean: async () => null };
  const model = { find: () => empty, findOne: () => one, aggregate: async () => [], countDocuments: async () => 0 };
  return { models: async () => ({ Doctor: model, Specialty: model, Appointment: model, Family: model, Payment: model, Prescription: model, Review: model, Log: { ...model, create: async () => {} } }) };
});

const PASSWORD = "three words here";
const roles = Object.keys(homes) as Role[];
const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};
const enter = (email: string, password = PASSWORD, next: string | null = null) =>
  signIn(next, {}, form({ email, password, remember: "on" }));
const signUp = (email: string, extra = {}) =>
  register({}, form({ name: "Rehana Begum", phone: "+880 1712-345678", email, password: PASSWORD, agree: "on", ...extra }));
const token = (to: string) => world.mail.findLast((m) => m.to === to)?.link.split("token=")[1] ?? "";
const confirm = async (email: string) => (await getAuth()).api.verifyEmail({ query: { token: token(email) } });
const row = (email: string) => world.db.user.find((u) => u.email === email)!;

beforeAll(async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  for (const role of roles) {
    await signUp(`${role}@example.com`);
    await confirm(`${role}@example.com`);
    row(`${role}@example.com`).role = role;
  }
});
beforeEach(() => {
  world.cookies.clear();
  world.limits.clear();
});

describe("each role only gets its own side", () => {
  const pages = {
    patient: [() => import("@/app/patient/layout"),  () => import("@/app/patient/page"), () => import("@/app/patient/visits/page"), () => import("@/app/patient/family/page"),
      () => import("@/app/patient/prescriptions/page"),
      () => import("@/app/patient/settings/page")],
    doctor: [
      () => import("@/app/doctor/layout"),
      () => import("@/app/doctor/page"),
      () => import("@/app/doctor/week/page"),
      () => import("@/app/doctor/patients/page"),
      () => import("@/app/doctor/earnings/page"),
      () => import("@/app/doctor/hours/page"),
      () => import("@/app/doctor/profile/page"),
    ],
    desk: [() => import("@/app/desk/layout"),  () => import("@/app/desk/page"), () => import("@/app/desk/new/page")],
    admin: [
      () => import("@/app/admin/layout"),
      () => import("@/app/admin/page"),
      () => import("@/app/admin/doctors/page"),
      () => import("@/app/admin/reviews/page"),
      () => import("@/app/admin/log/page"),
      () => import("@/app/admin/users/page"),
      () => import("@/app/admin/applications/page"),
      () => import("@/app/admin/specialties/page"),
      () => import("@/app/admin/visits/page"),
      () => import("@/app/admin/payments/page"),
      () => import("@/app/admin/refunds/page"),
    ],
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- a layout and a page take different props
  const open = async (load: () => Promise<{ default: any }>) => (await load()).default({ children: null, params: Promise.resolve({}), searchParams: Promise.resolve({}) });

  for (const role of roles)
    it(`${role}`, async () => {
      await expect(enter(`${role}@example.com`)).rejects.toThrow("redirect " + homes[role]);
      for (const owner of roles)
        for (const load of pages[owner])
          if (owner === role) await expect(open(load)).resolves.toBeTruthy();
          else await expect(open(load)).rejects.toThrow("404");
      if (role !== "admin") {
        await expect(listUsers()).rejects.toThrow("404");
        await expect(inviteStaff({ name: "X", email: "x@example.com", role: "admin" })).rejects.toThrow("404");
        await expect(invite({}, form({ name: "X", email: "x@example.com", role: "admin" }))).rejects.toThrow("404");
        expect(row("x@example.com")).toBeUndefined();
        const { save, show, move } = await import("@/app/admin/specialties/actions");
        const applications = await import("@/app/admin/applications/actions");
        const id = "0".repeat(24);
        for (const act of [() => save({}, form({})), () => show(id, true), () => move(id, 1), () => applications.approve({}, form({ id })), () => applications.decline({}, form({ id })), () => applications.offerMeeting({}, form({ id }))])
          await expect(act()).rejects.toThrow("404");
      }
      const refused = async (only: string[], acts: (() => Promise<unknown>)[]) => {
        if (!only.includes(role)) for (const act of acts) await expect(act()).rejects.toThrow("404");
      };
      const patient = await import("@/app/patient/actions");
      const booking = await import("@/app/(public)/book/actions");
      await refused(["patient"], [() => booking.bookVisit("x", {}, form({})), () => patient.cancelVisit(form({ id: "x" })), () => patient.moveVisit("x", form({})), () => patient.saveMember({}, form({})), () => patient.removeMember(form({ id: "x" }))]);
      const desk = await import("@/app/desk/actions");
      await refused(["desk", "admin"], [() => desk.checkIn(form({})), () => desk.noShow(form({})), () => desk.takePayment(form({})), () => desk.cancel(form({})), () => desk.book({}, form({}))]);
      const doctor = await import("@/app/doctor/actions");
      await refused(["doctor"], [() => doctor.finish(form({})), () => doctor.cancel(form({}))]);
      const paying = await import("@/app/(public)/book/pay/actions");
      await refused(["patient"], [() => paying.payOnline("x", form({})), () => paying.payAtDesk("x")]);
      const refunds = await import("@/app/admin/refunds/actions");
      await refused(["admin"], [() => refunds.markRefunded(form({}))]);
      const writing = await import("@/app/doctor/visit/[id]/actions");
      await refused(["doctor"], [() => writing.signPrescription("x", {}, form({}))]);
      const boss = await import("@/app/admin/actions");
      await refused(["admin"], [() => boss.setDoctor(form({})), () => boss.setBlocked(form({})), () => boss.blockNow(form({})), () => boss.settleReview(form({}))]);
      await refused(["doctor"], [async () => (await import("@/app/doctor/profile/actions")).flagReview(form({}))]);
      await refused(["patient"], [async () => (await import("@/app/patient/actions")).review(form({}))]);
      const settings = await import("@/app/patient/settings/actions");
      await refused(["patient"], [() => settings.saveProfile({}, form({})), () => settings.changePassword({}, form({}))]);
      if (role !== "doctor") {
        const hours = await import("@/app/doctor/hours/actions");
        const profile = await import("@/app/doctor/profile/actions");
        for (const act of [() => hours.saveWeek({}, form({})), () => hours.addTimeOff({}, form({})), () => hours.removeTimeOff(form({ id: "x" })), () => profile.save({}, form({ fee: "1" })), () => profile.changePhoto("{}")])
          await expect(act()).rejects.toThrow("404");
      }
    });

  it("nobody signed in goes to the sign-in page", async () => {
    for (const load of Object.values(pages).flat()) await expect(open(load)).rejects.toThrow("redirect /login");
    await expect(listUsers()).rejects.toThrow("redirect /login");
  });

  it("a made-up cookie is nobody", async () => {
    world.cookies.set("better-auth.session_token", "made.up");
    await expect(requireRole("admin")).rejects.toThrow("redirect /login");
  });

  it("a changed role counts at once, without signing in again", async () => {
    await enter("desk@example.com").catch(() => {});
    row("desk@example.com").role = "patient";
    await expect(requireRole("desk")).rejects.toThrow("404");
    row("desk@example.com").role = "desk";
  });
});

describe("making an account", () => {
  it("is always a patient, whatever the form sends, and waits for the email", async () => {
    await signUp("New@Example.com", { role: "admin", emailVerified: "true" });
    expect(row("new@example.com")).toMatchObject({ role: "patient", emailVerified: false, phone: "01712345678" });
    expect(await enter("new@example.com")).toEqual({ unconfirmed: "new@example.com" });
    expect(await getUser()).toBeNull();
    await confirm("new@example.com");
    await expect(enter("new@example.com")).rejects.toThrow("redirect /patient");
  });

  it("doesn't say an email is taken, and leaves that account alone", async () => {
    const before = JSON.stringify(row("admin@example.com"));
    expect(await signUp("admin@example.com", { password: "another password" })).toEqual({ done: "admin@example.com" });
    expect(world.mail.at(-1)).toMatchObject({ to: "admin@example.com", subject: "You already have a Care.IO account" });
    expect(JSON.stringify(row("admin@example.com"))).toBe(before);
    expect((await enter("admin@example.com", "another password")).problem).toBeTruthy();
  });

  it("names every box that needs fixing and never sends the password back", async () => {
    const state = await register({}, form({ name: " ", phone: "123", email: "nope", password: "short" }));
    expect(Object.keys(state.errors!).sort()).toEqual(["agree", "email", "name", "password", "phone"]);
    expect(JSON.stringify(state)).not.toContain("short");
  });
});

describe("signing in", () => {
  it("locks after five wrong passwords, and says the same for an email nobody uses", async () => {
    for (const email of ["patient@example.com", "nobody@example.com"]) {
      const said = [];
      for (let i = 0; i < 5; i++) said.push(await enter(email, "wrong password"));
      expect(said[0].problem?.text).toBe("Check both and try again.");
      expect(said[2].problem?.text).toContain("Two tries left");
      expect(said[3].problem?.text).toContain("One try left");
      expect(said[4]).toEqual({ locked: true });
    }
    expect(await enter("patient@example.com")).toEqual({ locked: true });
  });

  it("signing out ends the session itself, not only the cookie", async () => {
    await enter("doctor@example.com").catch(() => {});
    const kept = new Map(world.cookies);
    expect((await getUser())?.role).toBe("doctor");
    await expect(signOut()).rejects.toThrow("redirect /login");
    for (const [k, v] of kept) world.cookies.set(k, v);
    expect(await getUser()).toBeNull();
  });
});

describe("a new password", () => {
  it("opens a locked account, ends old sessions, and its link works once", async () => {
    await enter("doctor@example.com").catch(() => {});
    for (let i = 0; i < 6; i++) await enter("doctor@example.com", "wrong password");
    await forgotPassword({}, form({ email: "doctor@example.com" }));
    const link = token("doctor@example.com");
    const save = (again = "a newer password") => resetPassword({}, form({ token: link, password: "a newer password", again }));

    expect((await save("different one")).errors).toHaveProperty("again");
    expect(await save()).toEqual({ done: "saved" });
    expect(world.mail.at(-1)?.subject).toBe("Your password was changed");
    expect(await getUser()).toBeNull();
    expect(await save()).toEqual({ used: true });
    await expect(enter("doctor@example.com", "a newer password")).rejects.toThrow("redirect /doctor");
  });

  it("says the same for an email nobody uses, and sends nothing", async () => {
    const sent = world.mail.length;
    expect(await forgotPassword({}, form({ email: "nobody@example.com" }))).toEqual({ done: "nobody@example.com" });
    expect(world.mail.length).toBe(sent);
  });
});

describe("inviting staff", () => {
  it("the link sets a password and opens the right dashboard", async () => {
    await enter("admin@example.com").catch(() => {});
    expect(await invite({}, form({ name: "Tania", email: "tania@example.com", role: "desk" }))).toEqual({ done: "Tania" });
    expect((await invite({}, form({ name: "Tania", email: "tania@example.com", role: "desk" }))).errors).toHaveProperty("email");
    expect((await invite({}, form({ name: "Dr. X", email: "dr@example.com", role: "doctor" }))).errors).toHaveProperty("role");
    expect((await listUsers()).find((u) => u.email === "tania@example.com")).toMatchObject({ role: "desk", emailVerified: false });
    await signOut().catch(() => {});

    const set = form({ token: token("tania@example.com"), password: PASSWORD, again: PASSWORD });
    expect(await resetPassword({}, set)).toEqual({ done: "saved" });
    await expect(enter("tania@example.com")).rejects.toThrow("redirect /desk");
  });
});

it("after signing in, only goes back to a page on this site that the role can open", () => {
  expect(landing("patient", "/doctors/nusrat-jahan?day=1")).toBe("/doctors/nusrat-jahan?day=1");
  expect(landing("patient", "/patient/visits")).toBe("/patient/visits");
  for (const bad of [null, "", "visits", "/admin", "/admin/users", "/login", "//evil.com", "/\\evil.com", "/\t/evil.com", "https://evil.com"])
    expect(landing("patient", bad)).toBe("/patient");
});
