import "server-only";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { getSessionCookie } from "better-auth/cookies";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { after } from "next/server";
import { cache } from "react";
import type { Role } from "@/components/dashboard/menus";
import { clinic } from "@/lib/clinic";
import { authDatabase, forget } from "./database";
import { sendEmail, siteUrl } from "./email";

/**
 * There is no public /api/auth route on purpose. Every form goes through a Server Action, so nobody can reach the
 * library's own endpoints and get around the limits, the lock or a role check.
 */
async function build() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("BETTER_AUTH_SECRET is missing or shorter than 32 characters. See .env.example.");

  const auth = betterAuth({
    appName: "Care.IO",
    secret,
    baseURL: siteUrl,
    database: await authDatabase(),
    logger: { level: "error" },
    user: {
      additionalFields: {
        // input: false means no form can set it, whatever someone sends.
        role: { type: "string", required: true, defaultValue: "patient", input: false },
        phone: { type: "string", required: false },
        blocked: { type: "boolean", required: false, input: false },
      },
    },
    databaseHooks: {
      session: {
        create: {
          // Checked after the password, so only its owner ever learns an account is blocked.
          before: async (session) => {
            const user = (await (await auth.$context).internalAdapter.findUserById(session.userId)) as { blocked?: boolean } | null;
            if (user?.blocked) throw new APIError("FORBIDDEN", { code: "ACCOUNT_BLOCKED", message: "Account blocked" });
          },
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      autoSignIn: false,
      requireEmailVerification: true,
      minPasswordLength: 10,
      revokeSessionsOnPasswordReset: true,
      resetPasswordTokenExpiresIn: 30 * 60,
      sendResetPassword: ({ user, token }) =>
        sendEmail({
          to: user.email,
          subject: "Set a new password",
          preview: "The link works for 30 minutes.",
          title: "Set a new password",
          text: "Someone asked for this from the sign-in page. If it was you, go ahead.",
          button: { label: "Choose a new password", path: `/reset-password?token=${token}` },
          small: "The link works for 30 minutes and only once. If it wasn’t you, ignore this. Your old password still works.",
        }),
      // The form says "check your email" either way, so nobody can use it to find out who has an account.
      onExistingUserSignUp: ({ user }) =>
        sendEmail({
          to: user.email,
          subject: "You already have a Care.IO account",
          preview: "Sign in, or set a new password.",
          title: "You already have an account",
          text: "Someone tried to make an account with this email. If it was you, sign in, or set a new password if you’ve forgotten it.",
          button: { label: "Set a new password", path: "/forgot-password" },
          small: "If it wasn’t you, do nothing. Your account hasn’t changed.",
        }),
      onPasswordReset: async ({ user }) => {
        await forget(`sign-in:${user.email}`);
        if (!user.emailVerified) {
          // Opening the link proved the address is theirs. This is also how invited staff confirm it.
          await (await auth.$context).internalAdapter.updateUser(user.id, { emailVerified: true });
          return;
        }
        const when = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Dhaka", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true,
        }).format(new Date());
        after(
          sendEmail({
            to: user.email,
            subject: "Your password was changed",
            preview: "If that wasn’t you, act now.",
            title: "Your password was changed",
            text: `It happened on ${when}. Every other device has been signed out.`,
            button: { label: "Wasn’t you? Set a new one", path: "/forgot-password" },
            small: `If it wasn’t you, call the desk on ${clinic.phone} too.`,
          }).catch(logEmail),
        );
      },
    },
    emailVerification: {
      expiresIn: 24 * 60 * 60,
      sendOnSignIn: true,
      sendVerificationEmail: ({ user, token }) =>
        sendEmail({
          to: user.email,
          subject: "Confirm your email for Care.IO",
          preview: "One tap and your account is open.",
          title: "Is this your email?",
          text: "Tap the button and your account is open. We send tickets and receipts here, so it has to work.",
          button: { label: "Yes, confirm it", path: `/verify-email?token=${token}` },
          small: "The link works for 24 hours. If you didn’t sign up, do nothing and the account stays closed.",
        }),
    },
    // Sending after the answer keeps "no such account" and "email sent" equally fast.
    advanced: { backgroundTasks: { handler: (task) => after(task.catch(logEmail)) } },
    plugins: [nextCookies()],
  });
  return auth;
}

const logEmail = (error: unknown) => console.error("[email]", error instanceof Error ? error.message : "failed");

let auth: ReturnType<typeof build> | undefined;

export function getAuth() {
  auth ??= build().catch((error) => {
    // Forget the failed attempt, so the next request tries again.
    auth = undefined;
    throw error;
  });
  return auth;
}

/** Who is signed in, read from the database, so a changed role or an ended session counts at once. */
export const getUser = cache(async () => {
  const head = await headers();
  if (!getSessionCookie(head)) return null;
  const session = await (await getAuth()).api.getSession({ headers: head });
  if (!session) return null;
  const { id, name, email, role, phone } = session.user;
  return { id, name, email, phone: phone ?? "", role: role as Role };
});

/**
 * Call this first in every page, layout, action and data function behind a sign-in. A layout alone isn't enough:
 * Next.js doesn't run it again when someone moves between pages. The wrong role gets a 404, not a hint.
 */
export async function requireRole(...roles: [Role, ...Role[]]) {
  const user = await getUser();
  if (!user) redirect("/login");
  if (!roles.includes(user.role)) notFound();
  return user;
}
