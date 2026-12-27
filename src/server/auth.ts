import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { Role } from "@/components/dashboard/menus";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { models } from "./models";

const WEEK = 7 * 24 * 60 * 60;

function key() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET is missing or shorter than 32 characters. See .env.example.");
  return new TextEncoder().encode(secret);
}

/** Signs someone in for a week, or until the browser closes. The token holds the account's id and nothing else. */
export async function startSession(userId: string, remember: boolean) {
  const token = await new SignJWT().setProtectedHeader({ alg: "HS256" }).setSubject(userId).setIssuedAt().setExpirationTime(`${WEEK}s`).sign(key());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, // no script on the page can read it
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(remember && { maxAge: WEEK }),
  });
}

// shortcut: signing out clears this browser's cookie, a token copied out of it before that works until its week is
// over. Keep a list of sessions in the database if that ever matters; blocking the account stops it at once.
export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Who is signed in. The account is read from the database each time, so a changed role or a block counts at once. */
export const getUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const secret = key();
  const id = await jwtVerify(token, secret, { algorithms: ["HS256"] }).then(({ payload }) => payload.sub, () => undefined);
  if (!id) return null; // made up, changed or too old
  const { User } = await models();
  const user = await User.findById(id).lean();
  if (!user || user.blocked) return null;
  return { id, name: user.name, email: user.email, phone: user.phone ?? "", role: user.role as Role };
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
