import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { ThemeToggle } from "@/components/theme-toggle";
import { clinic } from "@/lib/clinic";

// These pages can carry a one-time link in their address, so it's never passed on to another site.
export const metadata: Metadata = { robots: { index: false }, referrer: "same-origin" };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="fixed top-3 left-3 z-50 -translate-y-20 rounded-control bg-white px-[18px] py-3 text-[#0d2036] focus:translate-y-0"
      >
        Skip to the page
      </a>
      <header className="border-b">
        <div className="flex h-18 items-center justify-between gap-3.5 px-[clamp(18px,4.5vw,72px)]">
          <Link href="/" className="font-display text-[26px] leading-none font-bold tracking-[-0.03em]">Care.IO</Link>
          <p className="text-ui text-muted-foreground sm:ml-auto">
            <span className="max-sm:sr-only">Stuck? Call the desk, </span>
            <a href={`tel:${clinic.phone.replace(/\D/g, "")}`} className="py-2 font-bold whitespace-nowrap text-foreground">
              {clinic.phone}
            </a>
          </p>
          <ThemeToggle wordClass="max-sm:sr-only" />
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
      <SiteFooter />
    </div>
  );
}
