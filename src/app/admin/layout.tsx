import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireRole } from "@/server/auth";
import { waitingApplications } from "@/server/doctors";
import { reportedReviews } from "@/server/reviews";

export const metadata: Metadata = { robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("admin");
  const counts = { "/admin/applications": await waitingApplications(), "/admin/reviews": await reportedReviews() };
  return <DashboardShell role="admin" name={user.name} counts={counts}>{children}</DashboardShell>;
}
