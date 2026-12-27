import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Ask } from "@/components/visits";
import { taka } from "@/lib/time";
import { requireRole } from "@/server/auth";
import { refundList } from "@/server/payments";
import { PaymentRows } from "../payments/rows";
import { markRefunded } from "./actions";

export const metadata: Metadata = { title: "Refunds" };

export default async function RefundsPage() {
  await requireRole("admin");
  const rows = await refundList();
  return (
    <>
      <DashboardHeader title="Refunds" sub="Return the money in SSLCommerz, Stripe or from the drawer, then mark it here" />
      <Card>
        {rows.length ? (
          <PaymentRows rows={rows} action={(r) => (
            <Ask action={markRefunded} id={r.id} label="Mark as returned" about={`${r.name}, ${taka(r.amount)}`} title={`Is ${taka(r.amount)} already with ${r.name}?`}
              description="This only records it. It doesn’t move any money. The patient sees it under their visits." confirm="Yes, it’s returned" />
          )} />
        ) : (
          <CardContent className="pt-[18px] text-muted-foreground">Nothing to return.</CardContent>
        )}
      </Card>
    </>
  );
}
