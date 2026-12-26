import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireRole } from "@/server/auth";

export const metadata: Metadata = { robots: { index: false } };

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("patient");
  return <DashboardShell role="patient" name={user.name}>{children}</DashboardShell>;
}
