import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { PrintButton } from "@/components/print-button";
import { RxPaper } from "@/components/rx-paper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dayLabel } from "@/lib/time";
import { requireRole } from "@/server/auth";
import { myPrescriptions } from "@/server/prescriptions";

export const metadata: Metadata = { title: "Prescriptions" };

export default async function PrescriptionsPage({ searchParams }: PageProps<"/patient/prescriptions">) {
  await requireRole("patient");
  const papers = await myPrescriptions();
  const { open } = await searchParams;
  const shown = papers.find((p) => p.visit === open) ?? papers[0];
  return (
    <>
      <DashboardHeader title="Prescriptions" sub="Only you and the doctor who wrote it can open these">
        <Button asChild size="md"><Link href="/doctors">Book a visit</Link></Button>
      </DashboardHeader>
      {!shown ? (
        <Card>
          <CardHeader><CardTitle>No prescriptions yet</CardTitle></CardHeader>
          <CardContent className="text-muted-foreground">After a visit, the doctor’s prescription appears here.</CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
          <Card>
            <CardHeader><CardTitle>{papers.length} written</CardTitle></CardHeader>
            <ul className="max-h-[60vh] divide-y overflow-y-auto border-t">
              {papers.map((p) => (
                <li key={p.visit}>
                  <Link href={`/patient/prescriptions?open=${p.visit}`} scroll={false} aria-current={p === shown ? "true" : undefined}
                    className="block px-[18px] py-3 wrap-anywhere hover:bg-muted aria-[current]:bg-secondary aria-[current]:text-secondary-foreground">
                    <b className="block font-semibold">{p.name}</b>
                    {p.doctor.name}<br />{dayLabel(p.day)}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="wrap-anywhere">{shown.name}</CardTitle>
              <PrintButton />
            </CardHeader>
            <CardContent className="border-t bg-muted pt-[18px]">
              <div className="mx-auto max-w-[620px]"><RxPaper sheet={{ ...shown, signed: true }} /></div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
