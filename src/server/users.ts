import "server-only";
import type { Role } from "@/components/dashboard/menus";
import type { UserDoc } from "@/models/user";
import { requireRole } from "./auth";
import { record } from "./log";
import { models } from "./models";
import { hashPassword } from "./password";

/** False when the email is already in use. The unique index decides, so two sign-ups at once make one account. */
export async function createUser({ password, ...user }: Pick<UserDoc, "name" | "email"> & { phone?: string; role?: Role; password: string }) {
  const { User } = await models();
  try {
    await User.create({ ...user, passwordHash: await hashPassword(password) });
    return true;
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return false;
    throw error;
  }
}

export async function listUsers(search = "") {
  await requireRole("admin");
  const { User } = await models();
  const words = search.trim().slice(0, 60).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // shortcut: the newest 100 that match the email, add pages past that.
  const users = await User.find(words ? { email: { $regex: words } } : {}).sort({ createdAt: -1 }).limit(100).lean();
  return users.map(({ _id, name, email, role, blocked }) => ({ id: String(_id), name, email, role: role as Role, blocked: !!blocked }));
}

/** The admin picks the first password and tells them. False when the email is already in use. */
export async function addStaff(staff: { name: string; email: string; role: "desk" | "admin"; password: string }) {
  const admin = await requireRole("admin");
  if (!(await createUser(staff))) return false;
  await record(admin, "people", `Added ${staff.name}`, staff.role === "desk" ? "Front desk" : "Admin");
  return true;
}

/** A blocked account is signed out everywhere and can't sign in. Nobody can block themselves. */
export async function blockUser(id: string, blocked: boolean) {
  const admin = await requireRole("admin");
  if (id === admin.id) return;
  const { User } = await models();
  const user = await User.findByIdAndUpdate(id, { blocked }).lean();
  if (user) await record(admin, "people", `${blocked ? "Blocked" : "Unblocked"} ${user.name}`, user.email);
}
