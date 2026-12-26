import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { clinic } from "@/lib/clinic";
import { clockTime, dayLabel, todayKey } from "@/lib/time";
import { myVisits } from "@/server/appointments";
import { requireRole } from "@/server/auth";
import { myPrescriptions } from "@/server/prescriptions";
import { CancelButton, VisitList } from "./list";

export default async function PatientHome() {
  const user = await requireRole("patient");
  const [next, ...later] = (await myVisits()).filter((v) => v.upcoming || !!v.holdUntil || (v.status === "checked_in" && v.day === todayKey())).reverse();
  const [latest] = await myPrescriptions();
  return (
    <>
      <DashboardHeader title={`Hello, ${user.name.split(" ")[0]}`} sub={dayLabel(todayKey())}>
        <Button asChild size="md"><Link href="/doctors">Book a visit</Link></Button>
      </DashboardHeader>
      {!next ? (
        <Card>
          <CardHeader><CardTitle>No visit coming up</CardTitle></CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Pick a doctor and a time. Your serial shows here.</p>
            <Button asChild variant="sky" size="md" className="mt-4"><Link href="/doctors">Find a doctor</Link></Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          <section aria-label="Your next visit" className="on-navy flex flex-wrap items-center gap-x-10 gap-y-6 rounded-panel bg-navy p-6 text-on-navy sm:p-8">
            <div className="grid min-w-44 justify-items-center rounded-panel bg-secondary px-6 py-4 text-secondary-foreground">
              <span className="max-w-40 truncate">{next.holdUntil ? "Held for you" : `${next.name}’s serial is`}</span>
              <b className="font-display text-[72px] leading-none tracking-[-0.03em]">{String(next.serial).padStart(2, "0")}</b>
            </div>
            <div className="min-w-[220px] flex-1">
              <h2 className="text-heading-lg">{next.day === todayKey() ? "Today" : dayLabel(next.day)}, {clockTime(next.minute)}</h2>
              <p className="mt-1 text-on-navy-muted">{next.doctor}. {clinic.address}</p>
              <p className="mt-1 text-on-navy-muted">{next.holdUntil ? "Not paid yet. Pay now to keep this time." : next.status === "checked_in" ? "You’re checked in. Wait for your serial." : "Come ten minutes early."}</p>
              {next.holdUntil && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild variant="sky" size="md"><Link href={`/book/pay/${next.id}`}>Pay now</Link></Button>
                  <CancelButton visit={next} />
                </div>
              )}
              {next.upcoming && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {next.canMove && <Button asChild variant="sky" size="md"><Link href={`/patient/visits/${next.id}/move`}>Move</Link></Button>}
                  <CancelButton visit={next} />
                </div>
              )}
            </div>
          </section>
          {!!later.length && (
            <Card>
              <CardHeader>
                <CardTitle>Coming up</CardTitle>
                <Link href="/patient/visits" className="font-semibold text-link underline underline-offset-4">All visits</Link>
              </CardHeader>
              <VisitList visits={later} />
            </Card>
          )}
        </div>
      )}
      {latest && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Latest prescription</CardTitle>
            <Button asChild variant="outline" size="md"><Link href="/patient/prescriptions">Open and print</Link></Button>
          </CardHeader>
          <CardContent className="wrap-anywhere text-muted-foreground">{latest.name}, from {latest.doctor.name}, {dayLabel(latest.day)}</CardContent>
        </Card>
      )}
    </>
  );
}
