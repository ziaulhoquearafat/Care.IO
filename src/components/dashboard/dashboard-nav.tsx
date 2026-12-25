"use client";

import { Ellipsis } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogActions, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { type MenuItem, menus, type Role } from "./menus";

export type Counts = Partial<Record<string, number>>;

/** The most specific item wins, so /admin/visits/12 lights up Visits and not Today. */
export function activeHref(items: MenuItem[], path: string) {
  return items
    .filter((item) => path === item.href || path.startsWith(item.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

const cell =
  "relative flex items-center rounded-[9px] font-medium hover:bg-sky/12 hover:text-white aria-[current]:bg-sky aria-[current]:font-semibold aria-[current]:text-on-sky max-xl:justify-center min-h-[50px] sm:min-h-11 xl:gap-3 xl:px-3 max-sm:[&_svg]:size-6";

function Count({ n, className }: { n?: number; className?: string }) {
  if (!n) return null;
  return (
    <span
      className={cn(
        "ml-auto min-w-[22px] rounded-full bg-crimson px-1.5 text-center text-[13px] leading-[22px] font-bold text-on-crimson",
        className,
      )}
    >
      {n}
    </span>
  );
}

/** A full sidebar on wide screens, icons only below 1181px, a bar at the bottom of a phone. `counts` is keyed by href. */
export function DashboardNav({ role, counts = {} }: { role: Role; counts?: Counts }) {
  const items = menus[role];
  const active = activeHref(items, usePathname());
  const hasMore = items.length > 5;
  const rest = hasMore ? items.slice(4) : [];

  return (
    <nav
      aria-label="Dashboard"
      className="grid gap-1 max-sm:grid-cols-(--cols)"
      style={{ "--cols": `repeat(${Math.min(items.length, 5)}, minmax(0, 1fr))` } as React.CSSProperties}
    >
      {items.map((item, i) => {
        const n = counts[item.href];
        return (
          <Link
            key={item.href}
            href={item.href}
            title={item.label}
            aria-label={n ? `${item.label}, ${n}` : item.label}
            aria-current={item.href === active ? "page" : undefined}
            className={cn(cell, item.gap && "sm:mt-2 xl:mt-3.5", hasMore && i > 3 && "max-sm:hidden")}
          >
            <item.icon className="size-5 shrink-0" strokeWidth={1.8} aria-hidden />
            <span className="max-xl:hidden">{item.label}</span>
            <Count n={n} className="max-xl:absolute max-xl:top-0.5 max-xl:right-0.5" />
          </Link>
        );
      })}
      {hasMore && (
        <Dialog>
          <DialogTrigger
            aria-label="More pages"
            aria-current={rest.some((item) => item.href === active) ? "page" : undefined}
            className={cn(cell, "sm:hidden")}
          >
            <Ellipsis aria-hidden />
          </DialogTrigger>
          <DialogContent title="More">
            <div className="grid grid-cols-2 gap-1">
              {rest.map((item) => (
                <DialogClose asChild key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={item.href === active ? "page" : undefined}
                    className="flex min-h-12 items-center gap-2.5 rounded-control px-2.5 text-ui font-medium hover:bg-muted aria-[current]:bg-secondary aria-[current]:text-secondary-foreground"
                  >
                    <item.icon className="size-5 shrink-0" strokeWidth={1.8} aria-hidden />
                    {item.label}
                    <Count n={counts[item.href]} />
                  </Link>
                </DialogClose>
              ))}
            </div>
            <DialogActions>
              <DialogClose asChild>
                <Button variant="outline" size="md">Close</Button>
              </DialogClose>
            </DialogActions>
          </DialogContent>
        </Dialog>
      )}
    </nav>
  );
}
