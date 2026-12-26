import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { PrintButton } from "@/components/print-button";
import { RxPaper } from "@/components/rx-paper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { clockTime, dayLabel } from "@/lib/time";
import { requireRole } from "@/server/auth";
import { doctorVisit } from "@/server/prescriptions";
import { Write } from "./write";

export const metadata: Metadata = { title: "Visit" };

export default async function VisitPage({ params, searchParams }: PageProps<"/doctor/visit/[id]">) {
  await requireRole("doctor");
  const v = await doctorVisit((await params).id);
  if (!v) notFound();
  const copied = (await searchParams).copy;
  const from = v.past.find((p) => p.visit === copied);
  const empty = { found: "", meds: [], tests: "", advice: "", back: "" };
  const { found, meds, tests, advice, back } = v.paper ?? { ...empty, meds: from?.meds ?? [] };
  const sheet = { day: v.day, name: v.name, age: v.age, doctor: v.doctor, signed: !!v.paper, corrected: v.paper?.corrected };

  return (
    <>
      <DashboardHeader title={`${v.name}${v.age === null ? "" : `, ${v.age}`}`} sub={`${v.why || "No reason given"}. Serial ${v.serial}, ${dayLabel(v.day)} at ${clockTime(v.minute)}.`}>
        <Button asChild variant="outline" size="md"><Link href="/doctor">Back to the list</Link></Button>
        {v.paper && <PrintButton />}
      </DashboardHeader>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
        <Card>
          <CardContent className="pt-[18px]">
            {from && !v.paper && <Notice tone="wait" title="Medicines copied" className="mb-4">Check each one before you sign.</Notice>}
            {v.canWrite ? (
              <Write key={from?.visit ?? "new"} id={v.id} start={{ found, meds, tests, advice, back }} sheet={sheet} />
            ) : v.paper ? (
              <div className="max-w-[640px]"><RxPaper sheet={v.paper && { ...v.paper, signed: true }} /></div>
            ) : (
              <p className="text-muted-foreground">You can write once the desk has checked this patient in.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>What you wrote before</CardTitle></CardHeader>
          {!v.past.length ? (
            <CardContent className="text-muted-foreground">Nothing yet for {v.name}.</CardContent>
          ) : (
            <ul className="divide-y border-t">
              {v.past.map((p) => (
                <li key={p.visit} className="grid gap-2 px-[18px] py-3">
                  <Link href={`/doctor/visit/${p.visit}`} className="font-semibold text-link underline underline-offset-4">{dayLabel(p.day)}</Link>
                  <p className="wrap-anywhere text-muted-foreground">{p.meds.map((m) => m.name).join(", ") || p.found.slice(0, 80) || "Advice only"}</p>
                  {v.canWrite && !v.paper && !!p.meds.length && (
                    <Button asChild variant="outline" size="md" className="justify-self-start">
                      <Link href={`/doctor/visit/${v.id}?copy=${p.visit}`} aria-label={`Use the same medicines as ${dayLabel(p.day)}`}>Use the same medicines</Link>
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
