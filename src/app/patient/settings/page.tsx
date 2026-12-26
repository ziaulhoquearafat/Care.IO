import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { clinic } from "@/lib/clinic";
import { requireRole } from "@/server/auth";
import { Details, Password } from "./forms";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireRole("patient");
  return (
    <>
      <DashboardHeader title="Settings" sub="Your details and password" />
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <Card>
          <CardHeader><CardTitle>Your details</CardTitle></CardHeader>
          <CardContent>
            <Details name={user.name} phone={user.phone} />
            <p className="mt-4 text-muted-foreground">
              You sign in with <span className="wrap-anywhere">{user.email}</span>. To change it, or to delete your account, call the desk on {clinic.phone}.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Password</CardTitle></CardHeader>
          <CardContent><Password /></CardContent>
        </Card>
      </div>
    </>
  );
}
