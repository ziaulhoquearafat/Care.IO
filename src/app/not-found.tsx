import type { Metadata } from "next";
import Link from "next/link";
import { SiteFrame } from "@/components/site/site-frame";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteFrame>
      <section data-hero className="on-navy -mt-18 grid min-h-[86svh] items-center bg-navy pt-32 pb-16 text-on-navy">
        <div className="wrap">
          <h1 className="max-w-[11ch] text-display-lg">There’s no room with that number.</h1>
          <p className="mt-6 mb-8 text-lead text-on-navy-muted">The page may have moved, or the address has a typo.</p>
          <Button asChild variant="sky" size="lg" className="max-sm:w-full">
            <Link href="/">Go to the home page</Link>
          </Button>
        </div>
      </section>
    </SiteFrame>
  );
}
