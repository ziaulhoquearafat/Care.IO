import { memoryAdapter } from "better-auth/adapters/memory";
import { vi } from "vitest";
import { world } from "./world";

process.env.BETTER_AUTH_SECRET = "q7Vd2nXw9KfR4tLz8BpY1mHs6JcG3aUe";

vi.mock("next/server", () => ({ after: async (task: Promise<unknown> | (() => unknown)) => (typeof task === "function" ? task() : task) }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
// The real ones throw too; these are easier to compare.
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error("redirect " + to);
  },
  notFound: () => {
    throw new Error("404");
  },
}));
vi.mock("@/server/database", () => ({
  authDatabase: async () => memoryAdapter(world.db),
  hit: async (key: string, max: number) => {
    const count = (world.limits.get(key) ?? 0) + 1;
    world.limits.set(key, count);
    return { ok: count <= max, left: Math.max(0, max - count) };
  },
  forget: async (key: string) => world.limits.delete(key),
}));
vi.mock("@/server/email", () => ({
  siteUrl: "http://localhost:3000",
  canSendEmail: () => true,
  sendEmail: async (m: { to: string; subject: string; button: { path: string } }) => {
    world.mail.push({ to: m.to, subject: m.subject, link: m.button.path });
  },
}));
