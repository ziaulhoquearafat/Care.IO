import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dayLabel, todayKey } from "@/lib/time";
import { myList } from "@/server/appointments";
import { requireRole } from "@/server/auth";
import { Patients } from "./list";
import { NoPractice } from "./no-practice";

export default async function DoctorToday() {
  await requireRole("doctor");
  const all = await myList();
  const today = all?.filter((v) => v.day === todayKey()) ?? [];
  const left = today.filter((v) => v.status === "confirmed" || v.status === "checked_in").length;
  return (
    <>
      <DashboardHeader title="Today" sub={`${dayLabel(todayKey())}${all ? `. ${left} to see` : ""}`} />
      {!all ? (
        <NoPractice />
      ) : (
        <Card>
          <CardHeader><CardTitle>Your list</CardTitle></CardHeader>
          {today.length ? <Patients visits={today} /> : <CardContent className="text-muted-foreground">Nobody is booked for today.</CardContent>}
        </Card>
      )}
    </>
  );
}
