import { menus, type Role } from "@/components/dashboard/menus";

export const homes = Object.fromEntries(
  Object.entries(menus).map(([role, items]) => [role, items[0].href]),
) as Record<Role, string>;

/** Where to go after signing in: back to where they were, unless that's another site or another role's dashboard. */
export function landing(role: Role, next?: string | null) {
  const home = homes[role];
  if (!next?.startsWith("/")) return home;
  // The URL parser reads "/\evil.com" and "//evil.com" the way a browser does.
  const url = URL.parse(next, "http://x");
  if (url?.origin !== "http://x") return home;
  const theirs = Object.values(homes).some((h) => h !== home && (url.pathname + "/").startsWith(h + "/"));
  return theirs || url.pathname === "/login" ? home : url.pathname + url.search;
}
