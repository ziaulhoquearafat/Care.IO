import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { clinic } from "@/lib/clinic";
import { clockTime, dayLabel, taka } from "@/lib/time";
import { myVisit } from "@/server/appointments";
import { requireRole } from "@/server/auth";

export const metadata: Metadata = { title: "You’re on the list", robots: { index: false } };

export default async function TicketPage({ params }: PageProps<"/book/ticket/[id]">) {
  await requireRole("patient");
  const v = await myVisit((await params).id);
  if (!v || !v.upcoming) notFound();
  return (
    <section className="on-navy bg-navy py-16 text-on-navy lg:py-24">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
        <div>
          <h1 className="text-display-md">You’re on the list</h1>
          <p className="mt-5 max-w-[46ch] text-lead text-on-navy-muted">{dayLabel(v.day)} at {clockTime(v.minute)}, with {v.doctor}. Bring {taka(v.fee)} for the desk.</p>
          <dl className="mt-8 max-w-[520px] divide-y divide-navy-line border-y border-navy-line">
            {[["Any time", "Find your serial under your visits"], [clockTime(v.minute - 10), "Come to the front desk, ten minutes early"]].map(([term, text]) => (
              <div key={term} className="grid grid-cols-[120px_minmax(0,1fr)] gap-4 py-3">
                <dt className="font-semibold">{term}</dt>
                <dd className="text-on-navy-muted">{text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="sky" size="lg"><Link href="/patient/visits">See your visits</Link></Button>
            <Button asChild variant="outline" size="lg"><Link href="/doctors">Book someone else</Link></Button>
          </div>
        </div>
        <div className="grid justify-items-center gap-1 rounded-panel bg-secondary p-8 text-center text-secondary-foreground">
          <p className="wrap-anywhere">{v.name}, your serial is</p>
          <p className="font-display text-[120px] leading-none font-bold tracking-[-0.04em] tabular-nums">{String(v.serial).padStart(2, "0")}</p>
          <p className="font-display text-heading-sm font-semibold">{v.doctor}</p>
          <p>{dayLabel(v.day)}, {clockTime(v.minute)}</p>
          <p className="mt-4 w-full border-t-2 border-dotted border-current pt-4">{clinic.address}</p>
        </div>
      </div>
    </section>
  );
}
