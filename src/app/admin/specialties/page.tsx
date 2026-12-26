import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { requireRole } from "@/server/auth";
import { listSpecialties } from "@/server/specialties";
import { Specialties } from "./list";

export const metadata: Metadata = { title: "Specialties" };

export default async function SpecialtiesPage() {
  await requireRole("admin");
  return (
    <>
      <DashboardHeader title="Specialties" sub="What patients choose from, in this order" />
      <Specialties rows={await listSpecialties()} />
    </>
  );
}
