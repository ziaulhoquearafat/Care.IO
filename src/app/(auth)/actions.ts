"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clinic } from "@/lib/clinic";
import { landing } from "@/lib/landing";
import { type FormState, readForm, refill, registerForm, signInForm } from "@/lib/validation";
import { endSession, startSession } from "@/server/auth";
import { forget, hit } from "@/server/database";
import { models } from "@/server/models";
import { checkPassword } from "@/server/password";
import { createUser } from "@/server/users";
import type { Role } from "@/components/dashboard/menus";

const MINUTE = 60;
const HOUR = 60 * MINUTE;

function fail(error: unknown, form: FormData): FormState {
  console.error("[account]", error instanceof Error ? error.message : error);
  return {
    problem: { title: "Something broke on our side", text: `Nothing was saved. Try again in a minute, or call the desk on ${clinic.phone}.` },
    values: refill(form),
  };
}

async function visitor() {
  const head = await headers();
  return head.get("x-real-ip") ?? head.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

/** Saves the account, then sends them to sign in. Always a patient: nothing the form sends can pick a role. */
export async function register(next: string | null, _: FormState, form: FormData): Promise<FormState> {
  const read = readForm(registerForm, form);
  if ("state" in read) return read.state;
  const { name, phone, email, password } = read.data;
  const values = refill(form);
  try {
    // Enough from one connection for a whole waiting room.
    if (!(await hit(`register-from:${await visitor()}`, 40, HOUR)).ok) return { problem: { title: "That’s a lot of tries", text: "Wait an hour, then try again." }, values };
    if (!(await createUser({ name, phone, email, password }))) return { errors: { email: "That email already has an account. Sign in instead." }, values };
  } catch (error) {
    return fail(error, form);
  }
  redirect(`/login?new=1${next ? `&next=${encodeURIComponent(next)}` : ""}`);
}

export async function signIn(next: string | null, _: FormState, form: FormData): Promise<FormState & { locked?: boolean }> {
  const read = readForm(signInForm, form);
  if ("state" in read) return read.state;
  const { email, password } = read.data;
  const values = { email };
  let role: Role;
  try {
    // Counted before the password is checked, so many tries at the same moment can't slip through.
    const [tries, connection] = await Promise.all([
      hit(`sign-in:${email}`, 5, 15 * MINUTE),
      hit(`sign-in-from:${await visitor()}`, 100, 15 * MINUTE),
    ]);
    if (!tries.ok) return { locked: true };
    if (!connection.ok) return { problem: { title: "That’s a lot of tries", text: "Wait 15 minutes, then try again." }, values };

    const { User } = await models();
    const user = await User.findOne({ email }).select("+passwordHash").lean();
    if (!(await checkPassword(password, user?.passwordHash)) || !user) {
      if (!tries.left) return { locked: true };
      const warn = tries.left < 3 ? ` ${tries.left === 1 ? "One try" : "Two tries"} left before we lock sign-in for 15 minutes.` : "";
      return { problem: { title: "That email and password don’t match", text: "Check both and try again." + warn }, values };
    }
    // Said only after the right password, so only its owner ever learns an account is blocked.
    if (user.blocked) return { problem: { title: "This account is blocked", text: `Call the desk on ${clinic.phone}.` }, values };
    await startSession(String(user._id), form.get("remember") === "on");
    await forget(`sign-in:${email}`);
    role = user.role as Role;
  } catch (error) {
    return fail(error, form);
  }
  redirect(landing(role, next));
}

export async function signOut() {
  await endSession();
  redirect("/login");
}
