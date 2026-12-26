import "server-only";
import { generateId } from "better-auth";
import type { Role } from "@/components/dashboard/menus";
import { getAuth, requireRole } from "./auth";
import { sendEmail } from "./email";

export async function listUsers() {
  await requireRole("admin");
  const { adapter } = await (await getAuth()).$context;
  // shortcut: the newest 100 only, add search and pages with the rest of the Users screen in Phase 7.
  const users = await adapter.findMany<{ id: string; name: string; email: string; role: string; emailVerified: boolean }>({
    model: "user",
    limit: 100,
    sortBy: { field: "createdAt", direction: "desc" },
  });
  return users.map(({ id, name, email, role, emailVerified }) => ({ id, name, email, role: role as Role, emailVerified }));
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
  return true;
}
