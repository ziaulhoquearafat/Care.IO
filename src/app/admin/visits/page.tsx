import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { requireRole } from "@/server/auth";
import { Day } from "../../desk/day";

export const metadata: Metadata = { title: "Visits" };

export default async function AdminVisits({ searchParams }: PageProps<"/admin/visits">) {
  await requireRole("admin");
  return (
    <>
      <DashboardHeader title="Visits" sub="Every doctor, today and the next seven days" />
      <Day base="/admin/visits" search={await searchParams} />
    </>
  );
}
