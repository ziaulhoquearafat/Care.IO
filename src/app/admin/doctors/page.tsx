import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Act, Ask } from "@/components/visits";
import { taka } from "@/lib/time";
import { requireRole } from "@/server/auth";
import { listDoctors } from "@/server/doctors";
import { setDoctor } from "../actions";

export const metadata: Metadata = { title: "Doctors" };

export default async function DoctorsAdminPage() {
  await requireRole("admin");
  const doctors = await listDoctors();
  return (
    <>
      <DashboardHeader title="Doctors" sub="Who patients can see and book" />
      <Card>
        {!doctors.length ? (
          <CardContent className="pt-[18px] text-muted-foreground">Nobody has been approved yet.</CardContent>
        ) : (
          <ul className="divide-y">
            {doctors.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-[18px] py-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary already sizes and crops it */}
                <img src={d.photo} alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
                <div className="min-w-[200px] flex-1">
                  <b className="font-semibold wrap-anywhere">{d.name}</b>
                  <p className="text-muted-foreground">{d.specialty}, {taka(d.fee)}. BMDC {d.bmdcNo}. {d.phone}</p>
                </div>
                {!d.on ? <Badge tone="off">Switched off</Badge> : d.hasHours ? <Badge tone="ok">On the site</Badge> : <Badge tone="wait">No hours yet</Badge>}
                {d.on && d.hasHours && <Button asChild variant="outline" size="md"><Link href={`/doctors/${d.slug}`} aria-label={`See the page of ${d.name}`}>See page</Link></Button>}
                {d.on ? (
                  <Ask action={setDoctor} id={d.id} label="Switch off" about={d.name} title={`Switch off ${d.name}?`}
                    description="Their page goes away and nobody new can book. Visits already booked stay: cancel them from Visits if needed." confirm="Switch off" />
                ) : (
                  <Act action={setDoctor} id={d.id} method="on" variant="outline" aria-label={`Switch on, ${d.name}`}>Switch on</Act>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
