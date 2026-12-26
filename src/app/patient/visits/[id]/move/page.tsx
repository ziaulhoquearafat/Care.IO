import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { clinic } from "@/lib/clinic";
import { clockTime, dayLabel } from "@/lib/time";
import { myVisit } from "@/server/appointments";
import { requireRole } from "@/server/auth";
import { publicDoctors } from "@/server/public";
import { moveVisit } from "../../../actions";

export const metadata: Metadata = { title: "Move a visit" };

export default async function MovePage({ params, searchParams }: PageProps<"/patient/visits/[id]/move">) {
  await requireRole("patient");
  const v = await myVisit((await params).id);
  if (!v) notFound();
  const [d] = v.canMove ? await publicDoctors({ slug: v.slug }) : [];
  const days = d?.days.filter((x) => x.times.length) ?? [];
  return (
    <>
      <DashboardHeader title="Move a visit" sub={`${v.name} with ${v.doctor}, ${dayLabel(v.day)} at ${clockTime(v.minute)}`}>
        <Button asChild variant="outline" size="md"><Link href="/patient/visits">Back</Link></Button>
      </DashboardHeader>
      {(await searchParams).missed && days.length > 0 && <Notice tone="wait" title="That time was just taken" className="mb-4">Your visit hasn’t changed. Pick another.</Notice>}
      {!days.length ? (
        <Notice tone="wait" title="This visit can’t be moved online">
          {v.canMove ? "There is no free time this week." : "A visit can be moved once, 6 hours or more before."} Call the desk on {clinic.phone}.
        </Notice>
      ) : (
        <Card>
          <CardContent className="pt-[18px]">
            <p className="text-muted-foreground">You can move it once. Press the new time.</p>
            <form action={moveVisit.bind(null, v.id)}>
              {days.map((day) => (
                <div key={day.key}>
                  <h2 className="mt-5 mb-2 font-semibold">{dayLabel(day.key)}</h2>
                  <div className="flex flex-wrap gap-2">
                    {day.times.map((t) => (
                      <Button key={t} type="submit" name="slot" value={`${day.key}|${t}`} variant="outline" size="md">{clockTime(t)}</Button>
                    ))}
                  </div>
                </div>
              ))}
            </form>
          </CardContent>
        </Card>
      )}
    </>
  );
}
