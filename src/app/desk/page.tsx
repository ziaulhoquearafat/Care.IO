import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { dayLabel, todayKey } from "@/lib/time";
import { requireRole } from "@/server/auth";
import { Day } from "./day";

export default async function DeskToday({ searchParams }: PageProps<"/desk">) {
  await requireRole("desk");
  return (
    <>
      <DashboardHeader title="Front desk" sub={dayLabel(todayKey())}>
        <Button asChild size="md"><Link href="/desk/new">New booking</Link></Button>
      </DashboardHeader>
      <Day base="/desk" search={await searchParams} />
    </>
  );
}
