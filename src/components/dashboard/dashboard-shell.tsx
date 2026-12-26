import { LogOut } from "lucide-react";
import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { type Counts, DashboardNav } from "./dashboard-nav";
import { menus, type Role, roleNames } from "./menus";

const initials = (name: string) =>
  name.replace(/^Dr\.?\s+/, "").split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase();

/** The frame patients, doctors, the desk and admins share. It only draws; each role's layout checks who is signed in. */
export function DashboardShell({
  role,
  name,
  counts,
  children,
}: {
  role: Role;
  name: string;
  counts?: Counts;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-canvas text-ui tabular-nums max-sm:pb-[calc(84px+env(safe-area-inset-bottom))] sm:grid sm:grid-cols-[74px_minmax(0,1fr)] xl:grid-cols-[224px_minmax(0,1fr)]">
      <aside className="on-navy z-30 flex flex-col bg-sidebar text-on-navy-muted max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:border-t max-sm:border-navy-line max-sm:px-2.5 max-sm:pt-[7px] max-sm:pb-[calc(7px+env(safe-area-inset-bottom))] sm:sticky sm:top-0 sm:h-dvh sm:overflow-y-auto sm:px-[11px] sm:py-6 xl:px-3.5 dark:sm:border-r">
        <Link
          href={menus[role][0].href}
          aria-label="Care.IO"
          className="mb-7 font-display text-[26px] leading-none font-bold tracking-[-0.03em] text-white max-xl:text-center max-sm:hidden xl:px-3"
        >
          <span className="xl:hidden" aria-hidden>C.</span>
          <span className="max-xl:hidden" aria-hidden>Care.IO</span>
        </Link>
        <DashboardNav role={role} counts={counts} />
        <div className="mt-auto flex items-center gap-[11px] pt-6 max-xl:justify-center max-sm:hidden xl:px-2">
          <span className="grid size-[38px] shrink-0 place-items-center rounded-full bg-secondary text-small font-bold text-secondary-foreground" aria-hidden>
            {initials(name)}
          </span>
          <div className="min-w-0 leading-snug max-xl:sr-only">
            <b className="block truncate font-semibold text-white">{name}</b>
            <span className="text-small">{roleNames[role]}</span>
          </div>
        </div>
      </aside>
      <main className="w-full max-w-[1560px] min-w-0 px-[clamp(16px,2.2vw,34px)] pt-[22px] pb-[26px]">{children}</main>
    </div>
  );
}

/** Title, one line under it, the light/dark switch, sign out, then the page's main button. */
export function DashboardHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-center gap-3">
      <div className="mr-auto min-w-[130px] flex-1">
        <h1 className="text-heading-lg max-sm:text-[23px]">{title}</h1>
        {sub && <p className="text-muted-foreground">{sub}</p>}
      </div>
      <ThemeToggle wordClass="max-md:sr-only" />
      <form action={signOut}>
        <Button type="submit" variant="outline" size="icon" aria-label="Sign out" title="Sign out" className="border-border bg-card">
          <LogOut strokeWidth={1.8} aria-hidden />
        </Button>
      </form>
      {children}
    </header>
  );
}
