import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { clinic } from "@/lib/clinic";
import { clockTime, dayLabel, meetingTime, taka } from "@/lib/time";
import { requireRole } from "@/server/auth";
import { myReceipt } from "@/server/payments";

export const metadata: Metadata = { title: "Receipt" };

export default async function ReceiptPage({ params }: PageProps<"/patient/visits/[id]/receipt">) {
  await requireRole("patient");
  const r = await myReceipt((await params).id);
  if (!r) notFound();
  const lines = [
    ["Patient", r.name],
    ["Visit", `${r.doctor}, ${dayLabel(r.day)} at ${clockTime(r.minute)}`],
    ["Paid with", r.provider],
    ["Paid on", meetingTime(r.at)],
    ["Reference", r.tranId],
    ...(r.status === "paid" ? [] : [["Now", r.status === "refunded" ? "Returned to you" : "To be returned"]]),
  ];
  return (
    <>
      <DashboardHeader title="Receipt" sub="Print this page from your browser if you need a copy">
        <Button asChild variant="outline" size="md"><Link href="/patient/visits">Back</Link></Button>
      </DashboardHeader>
      <Card className="max-w-[560px]">
        <CardContent className="pt-[18px]">
          <p className="font-display text-heading-sm font-semibold">Care.IO</p>
          <p className="text-muted-foreground">{clinic.address}</p>
          <p className="mt-5 font-display text-display-sm font-semibold">{taka(r.amount)}</p>
          <dl className="mt-4 divide-y border-y">
            {lines.map(([term, value]) => (
              <div key={term} className="grid grid-cols-[110px_minmax(0,1fr)] gap-3 py-2.5">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </>
  );
}
