// Every page and action against every role, without a database: the pages see empty lists.
// tests/auth.test.ts covers accounts and signing in, tests/database.test.ts what's on the pages.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { add } from "@/app/admin/users/actions";
import { homes, landing } from "@/lib/landing";
import { startSession } from "@/server/auth";
import { addStaff, listUsers } from "@/server/users";
import type { Role } from "@/components/dashboard/menus";
import { form, PASSWORD } from "./people";
import { world } from "./world";

vi.mock("@/server/models", () => {
  const empty: Record<string, unknown> = {};
  Object.assign(empty, { sort: () => empty, limit: () => empty, lean: async () => [] });
  const one = { sort: () => one, lean: async () => null };
  const model = { find: () => empty, findOne: () => one, aggregate: async () => [], countDocuments: async () => 0 };
  // An account's id is its role here.
  const User = { ...model, findById: (id: string) => ({ lean: async () => ({ name: id, email: `${id}@example.com`, phone: "", role: id, blocked: false }) }) };
  return { models: async () => ({ Doctor: model, Specialty: model, Appointment: model, Family: model, Payment: model, Prescription: model, Review: model, User, Log: { ...model, create: async () => {} } }) };
});

const roles = Object.keys(homes) as Role[];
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
      await startSession(role, true);
      for (const owner of roles)
        for (const load of pages[owner])
          if (owner === role) await expect(open(load)).resolves.toBeTruthy();
          else await expect(open(load)).rejects.toThrow("404");
      if (role !== "admin") {
        await expect(listUsers()).rejects.toThrow("404");
        await expect(addStaff({ name: "X", email: "x@example.com", role: "admin", password: PASSWORD })).rejects.toThrow("404");
        await expect(add({}, form({ name: "X", email: "x@example.com", role: "admin", password: PASSWORD }))).rejects.toThrow("404");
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
      await refused(["patient"], [() => settings.saveProfile({}, form({}))]);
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
});

it("after signing in, only goes back to a page on this site that the role can open", () => {
  expect(landing("patient", "/doctors/nusrat-jahan?day=1")).toBe("/doctors/nusrat-jahan?day=1");
  expect(landing("patient", "/patient/visits")).toBe("/patient/visits");
  for (const bad of [null, "", "visits", "/admin", "/admin/users", "/login", "//evil.com", "/\\evil.com", "/\t/evil.com", "https://evil.com"])
    expect(landing("patient", bad)).toBe("/patient");
});
