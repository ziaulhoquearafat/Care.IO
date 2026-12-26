"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clinic } from "@/lib/clinic";
import { landing } from "@/lib/landing";
import { emailForm, type FormState, readForm, refill, registerForm, resetForm, signInForm } from "@/lib/validation";
import { getAuth } from "@/server/auth";
import { forget, hit } from "@/server/database";
import { canSendEmail } from "@/server/email";
import type { Role } from "@/components/dashboard/menus";

const MINUTE = 60;
const HOUR = 60 * MINUTE;

const broken = {
  title: "Something broke on our side",
  text: `Nothing was saved. Try again in a minute, or call the desk on ${clinic.phone}.`,
};
const noEmail = {
  title: "We can’t send email right now",
  text: `You need one to go on. Call the desk on ${clinic.phone} and we’ll help.`,
};
const tooMany = { title: "That’s a lot of tries", text: "Wait an hour, then try again." };

function fail(error: unknown, form?: FormData): FormState {
  console.error("[account]", error instanceof Error ? error.message : error);
  return { problem: broken, values: form && refill(form) };
}

const codeOf = (error: unknown) => (error instanceof APIError ? error.body?.code : undefined);

async function visitor() {
  const head = await headers();
  return head.get("x-real-ip") ?? head.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

/** Five emails an hour to one address, and enough from one connection for a whole waiting room. */
async function mayEmail(email: string) {
  const [one, all] = await Promise.all([hit(`email:${email}`, 5, HOUR), hit(`email-from:${await visitor()}`, 40, HOUR)]);
  return one.ok && all.ok;
}

export async function signIn(next: string | null, _: FormState, form: FormData): Promise<FormState & { locked?: boolean; unconfirmed?: string }> {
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
    try {
      const auth = await getAuth();
      const { user } = await auth.api.signInEmail({
        body: { email, password, rememberMe: form.get("remember") === "on" },
        headers: await headers(),
      });
      role = (user as typeof user & { role: Role }).role;
    } catch (error) {
      if (codeOf(error) === "ACCOUNT_BLOCKED") return { problem: { title: "This account is blocked", text: `Call the desk on ${clinic.phone}.` }, values };
      if (codeOf(error) === "EMAIL_NOT_VERIFIED") return { unconfirmed: email };
      if (codeOf(error) !== "INVALID_EMAIL_OR_PASSWORD") throw error;
      if (!tries.left) return { locked: true };
      const warn = tries.left < 3 ? ` ${tries.left === 1 ? "One try" : "Two tries"} left before we lock sign-in for 15 minutes.` : "";
      return { problem: { title: "That email and password don’t match", text: "Check both and try again." + warn }, values };
    }
    await forget(`sign-in:${email}`);
  } catch (error) {
    return fail(error, form);
  }
  redirect(landing(role, next));
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const read = readForm(registerForm, form);
  if ("state" in read) return read.state;
  const { name, phone, email, password } = read.data;
  const values = refill(form);
  if (!canSendEmail()) return { problem: noEmail, values };
  try {
    if (!(await mayEmail(email))) return { problem: tooMany, values };
    const auth = await getAuth();
    await auth.api.signUpEmail({ body: { name, phone, email, password } });
    return { done: email };
  } catch (error) {
    return fail(error, form);
  }
}

export async function forgotPassword(_: FormState, form: FormData): Promise<FormState> {
  const read = readForm(emailForm, form);
  if ("state" in read) return read.state;
  const { email } = read.data;
  if (!canSendEmail()) return { problem: noEmail, values: { email } };
  try {
    if (!(await mayEmail(email))) return { problem: tooMany, values: { email } };
    await (await getAuth()).api.requestPasswordReset({ body: { email } });
    return { done: email };
  } catch (error) {
    return fail(error, form);
  }
}

/** Says true whether or not the address has an account. */
export async function sendAgain(kind: "confirm" | "password", address: string) {
  const email = emailForm.safeParse({ email: address }).data?.email;
  if (!email || !canSendEmail()) return false;
  try {
    if (!(await mayEmail(email))) return false;
    const { api } = await getAuth();
    if (kind === "confirm") await api.sendVerificationEmail({ body: { email } });
    else await api.requestPasswordReset({ body: { email } });
    return true;
  } catch (error) {
    fail(error);
    return false;
  }
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState & { used?: boolean }> {
  const read = readForm(resetForm, form);
  if ("state" in read) return read.state;
  try {
    await (await getAuth()).api.resetPassword({ body: { token: read.data.token, newPassword: read.data.password } });
    return { done: "saved" };
  } catch (error) {
    if (codeOf(error) === "INVALID_TOKEN" || codeOf(error) === "USER_NOT_FOUND") return { used: true };
    return fail(error);
  }
}

export async function signOut() {
  await (await getAuth()).api.signOut({ headers: await headers() });
  redirect("/login");
}
