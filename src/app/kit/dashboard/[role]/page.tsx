import Link from "next/link";
import { notFound } from "next/navigation";
import { DashboardHeader, DashboardShell } from "@/components/dashboard/dashboard-shell";
import { menus, type Role, roleNames } from "@/components/dashboard/menus";
import { Button } from "@/components/ui/button";
import { Parts } from "../../parts";

const people: Record<Role, string> = {
  patient: "Rehana Begum",
  doctor: "Dr. Farhana Islam",
  desk: "Tania Akter",
  admin: "Sadia Rahman",
};

export default async function KitDashboard({ params }: PageProps<"/kit/dashboard/[role]">) {
  const { role } = await params;
  // The layout hides this page too, but its sample words would still travel in the response.
  if (process.env.NODE_ENV === "production" || !Object.hasOwn(menus, role)) notFound();
  const r = role as Role;
  return (
    <DashboardShell role={r} name={people[r]} counts={{ [menus[r][1].href]: 3, "/admin/applications": 2 }}>
      <DashboardHeader title={roleNames[r]} sub="Sample page">
        <Button asChild size="md"><Link href="/kit">All parts</Link></Button>
      </DashboardHeader>
      <Parts />
    </DashboardShell>
  );
}
