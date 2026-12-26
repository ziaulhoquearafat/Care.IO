import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dayLabel, todayKey } from "@/lib/time";
import { myList } from "@/server/appointments";
import { requireRole } from "@/server/auth";
import { Patients } from "../list";
import { NoPractice } from "../no-practice";

export const metadata: Metadata = { title: "Week" };

export default async function WeekPage() {
  await requireRole("doctor");
  const all = await myList();
  const coming = all?.filter((v) => v.day > todayKey()) ?? [];
  return (
    <>
      <DashboardHeader title="Week" sub="Booked for the next seven days" />
      {!all ? (
        <NoPractice />
      ) : !coming.length ? (
        <Card><CardContent className="pt-[18px] text-muted-foreground">Nothing booked yet.</CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {[...new Set(coming.map((v) => v.day))].map((day) => (
            <Card key={day}>
              <CardHeader><CardTitle>{dayLabel(day)}</CardTitle></CardHeader>
              <Patients visits={coming.filter((v) => v.day === day)} />
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
