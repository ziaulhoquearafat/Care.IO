import "server-only";
import { generateId } from "better-auth";
import type { Role } from "@/components/dashboard/menus";
import { getAuth, requireRole } from "./auth";
import { record } from "./log";
import { sendEmail } from "./email";

export async function listUsers(search = "") {
  await requireRole("admin");
  const { adapter } = await (await getAuth()).$context;
  const words = search.trim().slice(0, 60);
  // shortcut: the newest 100 that match the email, add pages past that.
  const users = await adapter.findMany<{ id: string; name: string; email: string; role: string; emailVerified: boolean; blocked?: boolean }>({
    model: "user",
    limit: 100,
    ...(words && { where: [{ field: "email", operator: "contains" as const, value: words.toLowerCase() }] }),
    sortBy: { field: "createdAt", direction: "desc" },
  });
  return users.map(({ id, name, email, role, emailVerified, blocked }) => ({ id, name, email, role: role as Role, emailVerified, blocked: !!blocked }));
}

/** Makes the account without a password and emails a link to set one. False when the email is already in use. */
export async function inviteStaff({ name, email, role }: { name: string; email: string; role: "desk" | "admin" }) {
  const admin = await requireRole("admin");
  const { internalAdapter } = await (await getAuth()).$context;
  if (await internalAdapter.findUserByEmail(email)) return false;

  const user = await internalAdapter.createUser({ name, email, role, emailVerified: false }, { method: "admin" });
  const desk = role === "desk";
  try {
    const token = generateId(32);
    // The same kind of link as a forgotten password, only longer lived.
    await internalAdapter.createVerificationValue({
      identifier: `reset-password:${token}`,
      value: user.id,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    await sendEmail({
      to: email,
      subject: `${admin.name} added you to Care.IO`,
      preview: desk ? "Set a password to start at the front desk." : "Set a password to start.",
      title: desk ? "Welcome to the front desk" : "Welcome to Care.IO",
      text: `${admin.name} added you as ${desk ? "front desk staff. Set a password and you can start checking people in." : "an admin. Set a password to open the dashboard."}`,
      button: { label: "Set your password", path: `/reset-password?token=${token}` },
      small: "The link works for 24 hours. If you weren’t expecting this, ignore it.",
    });
  } catch (error) {
    // No email, no account: otherwise the address would be taken by someone who never heard about it.
    await internalAdapter.deleteUser(user.id);
    throw error;
  }
  await record(admin, "people", `Invited ${name}`, desk ? "Front desk" : "Admin");
  return true;
}

/** A blocked account is signed out everywhere and can't sign in. Nobody can block themselves. */
export async function blockUser(id: string, blocked: boolean) {
  const admin = await requireRole("admin");
  if (id === admin.id) return;
  const { internalAdapter } = await (await getAuth()).$context;
  const user = await internalAdapter.findUserById(id);
  if (!user) return;
  await internalAdapter.updateUser(id, { blocked });
  if (blocked) await internalAdapter.deleteUserSessions(id);
  await record(admin, "people", `${blocked ? "Blocked" : "Unblocked"} ${user.name}`, user.email);
}
