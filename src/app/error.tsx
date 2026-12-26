"use client";

import { SiteFrame } from "@/components/site/site-frame";
import { Button } from "@/components/ui/button";
import { clinic } from "@/lib/clinic";

export default function ErrorPage() {
  return (
    <SiteFrame>
      <section data-hero className="on-navy -mt-18 grid min-h-[86svh] items-center bg-navy pt-32 pb-16 text-on-navy">
        <div className="wrap">
          <h1 className="max-w-[11ch] text-display-lg">Something broke on our side.</h1>
          <p className="mt-6 mb-8 max-w-[46ch] text-lead text-on-navy-muted">
            Try again in a minute. If it keeps happening, call the desk on {clinic.phone}.
          </p>
          <Button variant="sky" size="lg" className="max-sm:w-full" onClick={() => location.reload()}>Try again</Button>
        </div>
      </section>
    </SiteFrame>
  );
}
