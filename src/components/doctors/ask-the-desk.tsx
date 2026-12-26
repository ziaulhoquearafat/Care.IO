import Image from "next/image";
import { clinic } from "@/lib/clinic";

export function AskTheDesk() {
  return (
    <section className="on-navy relative flex min-h-[600px] items-end overflow-hidden bg-navy text-white">
      <div data-drift className="absolute inset-x-0 -inset-y-[14%]">
        <Image src="/photos/desk.webp" alt="The bright front desk of the clinic" fill sizes="100vw" className="object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-navy/95 to-navy/15" />
      <div className="wrap relative grid items-end gap-x-14 gap-y-5 pt-40 pb-16 lg:grid-cols-[1.4fr_1fr]">
        <h2 data-reveal className="text-display-md">Still not sure?<br />Ask a person.</h2>
        <div data-reveal>
          <p className="max-w-[42ch] text-lead">Tell the desk what’s wrong and they’ll book the right doctor with you. It costs nothing to ask.</p>
          <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} className="mt-4 inline-block font-display text-[clamp(30px,3.4vw,48px)] font-semibold text-sky">
            {clinic.phone}
          </a>
        </div>
      </div>
    </section>
  );
}
