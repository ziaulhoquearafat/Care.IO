"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

const links = [
  ["Specialties", "/doctors#words"],
  ["Doctors", "/doctors"],
  ["How it works", "/#how"],
  ["Fees", "/#fees"],
  ["Find us", "/contact"],
] as const;

/** Hides on the way down, comes back on the way up. See-through on top of a navy opening section (data-hero). */
export function SiteHeader() {
  const path = usePathname();
  const menu = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [away, setAway] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (Math.abs(y - last) <= 4) return;
      setAway(y > last && y > 160 && !menu.current?.matches(":popover-open"));
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled || undefined}
      data-away={away || undefined}
      className="sticky top-0 z-40 h-18 border-b bg-background transition-[translate,background-color,color] duration-500 ease-out data-away:-translate-y-full focus-within:translate-y-0 over-hero:border-transparent over-hero:bg-transparent over-hero:text-on-navy over-hero:[--ring:var(--sky)]"
    >
      <div className="wrap flex h-full items-center gap-1.5 sm:gap-3.5">
        <Link href="/" className="mr-auto font-display text-[26px] leading-none font-bold tracking-[-0.03em] lg:mr-0">
          Care.IO
        </Link>
        <nav aria-label="Main" className="mx-auto hidden gap-7 text-[16px] font-medium lg:flex">
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              className="py-2.5 decoration-2 underline-offset-[7px] hover:underline aria-[current]:underline"
            >
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/login" className="hidden px-1.5 py-2.5 text-[16px] font-semibold underline-offset-[5px] hover:underline lg:block">
          Sign in
        </Link>
        <ThemeToggle wordClass="max-sm:sr-only" />
        <Button asChild variant="sky" size="md" className="max-sm:px-3.5">
          <Link href="/doctors">Book a visit</Link>
        </Button>
        <button type="button" popoverTarget="site-menu" aria-label="Menu" className="grid size-11 shrink-0 place-items-center lg:hidden">
          <Menu className="size-6" aria-hidden />
        </button>
      </div>
      {/* A native popover: Escape and a tap outside close it. */}
      <div
        ref={menu}
        id="site-menu"
        popover="auto"
        onClick={(e) => (e.target as Element).closest("a") && menu.current?.hidePopover()}
        className="fixed inset-auto top-18 right-[clamp(18px,4.5vw,72px)] w-[220px] rounded-panel border bg-popover p-2.5 text-popover-foreground shadow-menu lg:hidden"
      >
        <nav aria-label="Menu">
          {[...links, ["Sign in", "/login"] as const].map(([label, href]) => (
            <Link key={href} href={href} className="block rounded-control px-3.5 py-3 font-medium hover:bg-muted">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
