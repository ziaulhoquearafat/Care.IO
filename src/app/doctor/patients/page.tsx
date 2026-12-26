import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { dayLabel } from "@/lib/time";
import { requireRole } from "@/server/auth";
import { myPatients } from "@/server/prescriptions";
import { NoPractice } from "../no-practice";

export const metadata: Metadata = { title: "Patients" };

export default async function PatientsPage({ searchParams }: PageProps<"/doctor/patients">) {
  await requireRole("doctor");
  const q = String((await searchParams).q ?? "").slice(0, 60);
  const people = await myPatients(q);
  return (
    <>
      <DashboardHeader title="Patients" sub="People you’ve seen, and what you wrote for them" />
      {!people ? (
        <NoPractice />
      ) : (
        <Card>
          <form role="search" className="flex max-w-[420px] gap-2 p-[18px]">
            <Input type="search" name="q" defaultValue={q} aria-label="Name" placeholder="Find by name" />
            <Button type="submit" variant="outline" size="lg">Find</Button>
          </form>
          {!people.length ? (
            <CardContent className="text-muted-foreground">{q ? `Nobody matches “${q}”.` : "People show here after their first visit."}</CardContent>
          ) : (
            <ul className="divide-y border-t">
              {people.map((p, i) => (
                <li key={i} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-[18px] py-3">
                  <div className="min-w-[200px] flex-1">
                    <b className="font-semibold wrap-anywhere">{p.name}{p.age !== null && `, ${p.age}`}</b>
                    <p className="text-muted-foreground">Last here {dayLabel(p.last)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {p.visits.slice(0, 4).map((v) => (
                      <Button key={v.id} asChild variant="outline" size="md">
                        <Link href={`/doctor/visit/${v.id}`} aria-label={`${p.name}, ${dayLabel(v.day)}${v.written ? "" : ", no prescription"}`}>{dayLabel(v.day)}{!v.written && " (not written)"}</Link>
                      </Button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </>
  );
}
