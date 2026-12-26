import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { todayKey } from "@/lib/time";
import { requireRole } from "@/server/auth";
import { myPractice } from "@/server/doctors";
import { NoPractice } from "../no-practice";
import { TimeOff, Week } from "./forms";

export const metadata: Metadata = { title: "Hours" };

export default async function HoursPage() {
  await requireRole("doctor");
  const me = await myPractice();
  return (
    <>
      <DashboardHeader title="Hours and time off" sub="Patients can only book inside these times" />
      {me ? (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Week schedule={me.schedule} />
          <TimeOff rows={me.timeOff} today={todayKey()} />
        </div>
      ) : (
        <NoPractice />
      )}
    </>
  );
}
