import type { Metadata } from "next";
import Link from "next/link";
import { Bars } from "@/components/bars";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { dayLabel, dayOfMonth, shortDay, taka, todayKey } from "@/lib/time";
import { requireRole } from "@/server/auth";
import { gatewayNames } from "@/server/payments";
import { clinicReport } from "@/server/reports";

export const metadata: Metadata = { title: "Today" };

export default async function AdminToday() {
  await requireRole("admin");
  const r = await clinicReport();
  const today = todayKey();
  const names = { ...gatewayNames, cash: "Cash at the desk", card: "Card at the desk" };
  return (
    <>
      <DashboardHeader title="Today" sub={dayLabel(today)} />
      <div className="grid gap-4">
        <Card>
          <dl className="grid grid-cols-2 gap-px bg-border sm:grid-cols-4">
            {([["Seen", r.today.seen], ["Waiting", r.today.waiting], ["Still to come", r.today.toCome], ["Didn’t come", r.today.missed]] as const).map(([label, n]) => (
              <div key={label} className="bg-card px-[18px] py-3.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-heading-lg font-semibold">{n}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <Card>
            <CardHeader><CardTitle>Visits, last seven days</CardTitle></CardHeader>
            <CardContent>
              <Bars label="Visits, last seven days" items={r.week.map((d) => ({ key: d.day, value: d.value, top: String(d.value), under: `${shortDay(d.day)} ${dayOfMonth(d.day)}`, now: d.day === today }))} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Taken today</CardTitle>
              <Link href="/admin/payments" className="text-link underline underline-offset-4">See payments</Link>
            </CardHeader>
            <CardContent>
              <p className="text-heading-lg font-semibold">{taka(r.taken.today)}</p>
              <dl className="mt-2 divide-y">
                {r.taken.ways.map((w) => (
                  <div key={w.way} className="flex justify-between gap-3 py-2"><dt>{names[w.way]}</dt><dd className="font-medium">{taka(w.sum)}</dd></div>
                ))}
              </dl>
              <p className="mt-2 text-muted-foreground">This month: {taka(r.taken.month)}</p>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader><CardTitle>Finished visits this month</CardTitle></CardHeader>
          {r.doctors.length ? (
            <Table label="Finished visits this month, by doctor">
              <TableHeader>
                <TableRow><TableHead>Doctor</TableHead><TableHead num>Visits</TableHead><TableHead num>Fees</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {r.doctors.map((d) => (
                  <TableRow key={d.name}><TableCell>{d.name}</TableCell><TableCell num>{d.visits}</TableCell><TableCell num>{taka(d.fees)}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <CardContent className="text-muted-foreground">No visit has been finished this month.</CardContent>
          )}
        </Card>
      </div>
    </>
  );
}
