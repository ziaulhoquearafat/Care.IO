import type { Metadata } from "next";
import { Bars } from "@/components/bars";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dayOfMonth, shortDay, taka, todayKey } from "@/lib/time";
import { requireRole } from "@/server/auth";
import { myEarnings } from "@/server/reports";
import { NoPractice } from "../no-practice";

export const metadata: Metadata = { title: "Earnings" };

export default async function EarningsPage() {
  await requireRole("doctor");
  const e = await myEarnings();
  return (
    <>
      <DashboardHeader title="Earnings" sub="This month, from visits you finished" />
      {!e ? (
        <NoPractice />
      ) : !e.visits ? (
        <Card>
          <CardHeader><CardTitle>No fees this month yet</CardTitle></CardHeader>
          <CardContent className="text-muted-foreground">Each visit you finish adds its fee here.</CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          <Card>
            <dl className="grid gap-px bg-border sm:grid-cols-3">
              {([["Fees this month", taka(e.month)], ["Visits", String(e.visits)], ["Today so far", taka(e.today)]] as const).map(([label, value]) => (
                <div key={label} className="bg-card px-[18px] py-3.5">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-heading-lg font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card>
            <CardHeader><CardTitle>Day by day</CardTitle></CardHeader>
            <CardContent>
              <Bars label="Fees day by day" items={e.days.map((d) => ({ key: d.day, value: d.value, top: d.value.toLocaleString("en-US"), under: `${shortDay(d.day)} ${dayOfMonth(d.day)}`, now: d.day === todayKey() }))} />
              <p className="mt-3 text-small text-muted-foreground">These are fees before the clinic’s share.</p>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
