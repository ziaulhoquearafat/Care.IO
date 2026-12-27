// Making an account, signing in and signing out, against a real MongoDB given as TEST_MONGO_URI.
// It empties the "care-io-auth-test" database there, and nothing else.
import { SignJWT } from "jose";
import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { register, signIn, signOut } from "@/app/(auth)/actions";
import { add } from "@/app/admin/users/actions";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { getUser, requireRole } from "@/server/auth";
import { blockUser, listUsers } from "@/server/users";
import { form, PASSWORD, people } from "./people";
import { world } from "./world";

const uri = process.env.TEST_MONGO_URI;
vi.hoisted(() => {
  process.env.MONGO_DB = "care-io-auth-test";
  process.env.MONGO_URI = process.env.TEST_MONGO_URI;
});
vi.unmock("@/server/database");

const signUp = (who: { name: string; phone: string; email: string }, extra = {}, next: string | null = null) =>
  register(next, {}, form({ ...who, password: PASSWORD, agree: "on", ...extra }));
const enter = (email: string, password = PASSWORD, next: string | null = null, remember = "on") =>
  signIn(next, {}, form({ email, password, remember }));
const users = () => mongoose.connection.collection("users");
const row = (email: string) => users().findOne({ email });
const cookie = () => world.cookies.get(SESSION_COOKIE);

describe.skipIf(!uri)("accounts", () => {
  beforeAll(async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const own = await mongoose.createConnection(uri!, { dbName: "care-io-auth-test" }).asPromise();
    await own.dropDatabase();
    await own.close();
    for (const [role, who] of Object.entries(people)) {
      await expect(signUp(who)).rejects.toThrow("redirect /login?new=1");
      await users().updateOne({ email: who.email }, { $set: { role } });
    }
  }, 30_000);
  beforeEach(async () => {
    world.cookies.clear();
    await mongoose.connection.collection("limits").deleteMany({});
  });
  afterAll(() => mongoose.disconnect());

  describe("making an account", () => {
    it("saves the details, never the password, and sends no email", async () => {
      await expect(signUp({ name: " Rehana Begum ", phone: "+880 1712-345678", email: " Rehana@Example.com" })).rejects.toThrow("redirect /login?new=1");
      const saved = (await row("rehana@example.com"))!;
      expect(saved).toMatchObject({ name: "Rehana Begum", phone: "01712345678", role: "patient", blocked: false });
      expect(JSON.stringify(saved)).not.toContain(PASSWORD);
      expect(saved.passwordHash).toMatch(/^[0-9a-f]{32}:[0-9a-f]{64}$/);
      expect(world.mail).toEqual([]);
      expect(cookie()).toBeUndefined(); // they sign in themselves
    });

    it("is always a patient, whatever the form sends", async () => {
      await expect(signUp({ ...people.patient, email: "sneaky@example.com" }, { role: "admin", blocked: "true", passwordHash: "x" })).rejects.toThrow("redirect");
      expect(await row("sneaky@example.com")).toMatchObject({ role: "patient", blocked: false });
    });

    it("refuses an email that has an account, in any case, and leaves that account alone", async () => {
      const before = await row(people.admin.email);
      expect((await signUp({ ...people.patient, email: people.admin.email.toUpperCase() }, { password: "another password" })).errors).toHaveProperty("email");
      expect(await row(people.admin.email)).toEqual(before);
    });

    it("makes one account from ten sign-ups at once", async () => {
      const all = await Promise.allSettled(Array.from({ length: 10 }, () => signUp({ ...people.patient, email: "twice@example.com" })));
      expect(all.filter((r) => r.status === "rejected")).toHaveLength(1); // the one that was sent on
      expect(await users().countDocuments({ email: "twice@example.com" })).toBe(1);
    });

    it("names every box that needs fixing and never sends the password back", async () => {
      const state = await register(null, {}, form({ name: " ", phone: "123", email: "nope", password: "short" }));
      expect(Object.keys(state.errors!).sort()).toEqual(["agree", "email", "name", "password", "phone"]);
      expect(JSON.stringify(state)).not.toContain("short");
    });

    it("two people with one password don't get the same hash", async () => {
      expect((await row(people.desk.email))!.passwordHash).not.toBe((await row(people.admin.email))!.passwordHash);
    });

    it("remembers where they were going", async () => {
      await expect(signUp({ ...people.patient, email: "going@example.com" }, {}, "/book/x?day=1&time=2")).rejects.toThrow("redirect /login?new=1&next=%2Fbook%2Fx%3Fday%3D1%26time%3D2");
    });
  });

  describe("signing in", () => {
    it.each(Object.entries(people))("%s lands on their own side", async (role, { email, name }) => {
      await expect(enter(email)).rejects.toThrow(`redirect /${role}`);
      expect(await getUser()).toMatchObject({ role, email, name });
      expect(await getUser()).not.toHaveProperty("passwordHash");
    });

    it("sets a JWT that holds only the id, in a cookie no script can read", async () => {
      await enter(people.patient.email).catch(() => {});
      const [head, body] = cookie()!.split(".").slice(0, 2).map((part) => JSON.parse(Buffer.from(part, "base64url").toString()));
      expect(head).toEqual({ alg: "HS256" });
      expect(Object.keys(body).sort()).toEqual(["exp", "iat", "sub"]);
      expect(body.exp - body.iat).toBe(7 * 24 * 3600);
      expect(world.options).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/", maxAge: 7 * 24 * 3600 });
      await enter(people.patient.email, PASSWORD, null, "").catch(() => {});
      expect(world.options).not.toHaveProperty("maxAge"); // gone when the browser closes
    });

    it("locks after five wrong passwords, and says the same for an email nobody uses", async () => {
      for (const email of [people.patient.email, "nobody@example.com"]) {
        const said = [];
        for (let i = 0; i < 5; i++) said.push(await enter(email, "wrong password"));
        expect(said[0].problem?.text).toBe("Check both and try again.");
        expect(said[2].problem?.text).toContain("Two tries left");
        expect(said[3].problem?.text).toContain("One try left");
        expect(said[4]).toEqual({ locked: true });
        expect(await enter(email)).toEqual({ locked: true }); // the right one too
      }
      expect(cookie()).toBeUndefined();
    });

    it("a query in place of an email or password gets nowhere", async () => {
      expect((await enter('{"$gt":""}')).errors).toHaveProperty("email");
      expect((await enter(people.admin.email, '{"$gt":""}')).problem).toBeTruthy();
    });
  });

  describe("the token", () => {
    const sign = (id: string, secret: string, alg = "HS256", exp: string | number = "1h") =>
      new SignJWT().setProtectedHeader({ alg }).setSubject(id).setIssuedAt().setExpirationTime(exp).sign(new TextEncoder().encode(secret));

    it("only counts when this site signed it and it isn't too old", async () => {
      const id = String((await row(people.admin.email))!._id);
      const good = process.env.JWT_SECRET!;
      const part = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
      const now = Math.floor(Date.now() / 1000);
      const bad = [
        "made.up", "",
        await sign(id, "somebody-elses-secret-0123456789abcdef"),
        await sign(id, good, "HS256", now - 60),
        `${part({ alg: "none" })}.${part({ sub: id, exp: now + 999 })}.`,
        await sign("0".repeat(24), good), // an account that isn't there
      ];
      for (const token of bad) {
        world.cookies.set(SESSION_COOKIE, token);
        expect(await getUser()).toBeNull();
        await expect(requireRole("admin")).rejects.toThrow("redirect /login");
      }
      world.cookies.set(SESSION_COOKIE, await sign(id, good));
      expect((await getUser())?.role).toBe("admin");
    });

    it("a changed role counts at once, without signing in again", async () => {
      await enter(people.desk.email).catch(() => {});
      await users().updateOne({ email: people.desk.email }, { $set: { role: "patient" } });
      await expect(requireRole("desk")).rejects.toThrow("404");
      await users().updateOne({ email: people.desk.email }, { $set: { role: "desk" } });
      await expect(requireRole("desk")).resolves.toBeTruthy();
    });

    it("signing out takes the cookie away", async () => {
      await enter(people.doctor.email).catch(() => {});
      await expect(signOut()).rejects.toThrow("redirect /login");
      expect(cookie()).toBeUndefined();
      expect(await getUser()).toBeNull();
    });
  });

  describe("an admin", () => {
    it("adds staff who can sign in at once, and can't add a doctor or a taken email", async () => {
      const tania = { name: "Tania", email: "tania@example.com", role: "desk", password: "tania's first one" };
      await enter(people.admin.email).catch(() => {});
      expect(await add({}, form(tania))).toEqual({ done: "Tania" });
      const again = await add({}, form(tania));
      expect(again.errors).toHaveProperty("email");
      expect(JSON.stringify(again)).not.toContain(tania.password);
      expect((await add({}, form({ ...tania, email: "dr@example.com", role: "doctor" }))).errors).toHaveProperty("role");
      expect(await listUsers("TANIA@")).toEqual([{ id: expect.any(String), name: "Tania", email: "tania@example.com", role: "desk", blocked: false }]);
      expect(await listUsers(".*")).toEqual([]);
      world.cookies.clear();
      await expect(enter(tania.email, tania.password)).rejects.toThrow("redirect /desk");
    });

    it("blocks someone at once, lets them back in, and can't block themselves", async () => {
      const id = String((await row(people.patient.email))!._id);
      const me = String((await row(people.admin.email))!._id);
      await enter(people.patient.email).catch(() => {});
      const theirs = cookie()!;
      await enter(people.admin.email).catch(() => {});
      await blockUser(id, true);
      await blockUser(me, true);
      expect(await getUser()).not.toBeNull();
      world.cookies.set(SESSION_COOKIE, theirs);
      expect(await getUser()).toBeNull();
      expect((await enter(people.patient.email)).problem?.title).toBe("This account is blocked");
      expect((await enter(people.patient.email, "wrong password")).problem?.title).not.toContain("blocked");
      await enter(people.admin.email).catch(() => {});
      await blockUser(id, false);
      await expect(enter(people.patient.email)).rejects.toThrow("redirect /patient");
    });
  });
});
