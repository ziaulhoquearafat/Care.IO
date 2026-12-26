import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent } from "@/components/ui/card";
import { requireRole } from "@/server/auth";
import { allPayments } from "@/server/payments";
import { PaymentRows } from "./rows";

export const metadata: Metadata = { title: "Payments" };

export default async function PaymentsPage() {
  await requireRole("admin");
  const rows = await allPayments();
  return (
    <>
      <DashboardHeader title="Payments" sub="Online and at the desk, newest first" />
      <Card>
        {rows.length ? <PaymentRows rows={rows} /> : <CardContent className="pt-[18px] text-muted-foreground">No money has come in yet.</CardContent>}
      </Card>
    </>
  );
}
