import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { todayKey } from "@/lib/time";
import { myVisits } from "@/server/appointments";
import { requireRole } from "@/server/auth";
import { myReviewed } from "@/server/reviews";
import { VisitList } from "../list";

export const metadata: Metadata = { title: "Visits" };

export default async function VisitsPage() {
  await requireRole("patient");
  const all = await myVisits();
  const reviewed = await myReviewed();
  const coming = (v: (typeof all)[number]) => v.upcoming || !!v.holdUntil || (v.status === "checked_in" && v.day === todayKey());
  const groups = [
    ["Coming up", all.filter(coming).reverse(), "Nothing booked."],
    ["Before", all.filter((v) => !coming(v)), "Your past visits will show here."],
  ] as const;
  return (
    <>
      <DashboardHeader title="Visits" sub="Yours and your family’s">
        <Button asChild size="md"><Link href="/doctors">Book a visit</Link></Button>
      </DashboardHeader>
      <div className="grid gap-4">
        {groups.map(([title, visits, empty]) => (
          <Card key={title}>
            <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
            {visits.length ? <VisitList visits={visits} reviewed={reviewed} /> : <p className="px-[18px] pb-[18px] text-muted-foreground">{empty}</p>}
          </Card>
        ))}
      </div>
    </>
  );
}
