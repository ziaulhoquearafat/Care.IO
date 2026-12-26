import type { Metadata } from "next";
import Link from "next/link";
import { Stars } from "@/components/bars";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, Select } from "@/components/ui/field";
import { Act, Ask } from "@/components/visits";
import { dayLabel } from "@/lib/time";
import { hideReasons } from "@/models/review";
import { requireRole } from "@/server/auth";
import { adminReviews } from "@/server/reviews";
import { settleReview } from "../actions";

export const metadata: Metadata = { title: "Reviews" };

export default async function ReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  await requireRole("admin");
  const all = await adminReviews();
  const groups = {
    reported: ["Reported", all.filter((r) => r.reported && !r.hidden)],
    site: ["On the site", all.filter((r) => !r.hidden)],
    hidden: ["Hidden", all.filter((r) => r.hidden)],
  } as const;
  const asked = String((await searchParams).tab);
  const tab = asked in groups ? (asked as keyof typeof groups) : groups.reported[1].length ? "reported" : "site";
  const rows = groups[tab][1];
  return (
    <>
      <DashboardHeader title="Reviews" sub="Only people who came can write one" />
      <Card>
        <nav aria-label="Reviews" className="flex gap-2 overflow-x-auto p-[18px]">
          {Object.entries(groups).map(([key, [label, list]]) => (
            <Button key={key} asChild variant={key === tab ? "default" : "outline"} size="md" className="shrink-0">
              <Link href={`/admin/reviews?tab=${key}`} aria-current={key === tab ? "page" : undefined}>{label} {list.length}</Link>
            </Button>
          ))}
        </nav>
        {!rows.length ? (
          <CardContent className="text-muted-foreground">Nothing here.</CardContent>
        ) : (
          <ul className="divide-y border-t">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-start gap-x-4 gap-y-3 px-[18px] py-3.5">
                <div className="min-w-[220px] flex-1">
                  <Stars n={r.stars} />
                  {r.text && <p className="max-w-[70ch] whitespace-pre-line wrap-anywhere">{r.text}</p>}
                  <p className="text-muted-foreground">{r.name} about {r.doctor}, {dayLabel(r.day)}</p>
                  {r.reported && <Badge tone="wait">Reported by the doctor: {r.reported.toLowerCase()}</Badge>}
                  {r.hidden && <Badge tone="off">Hidden: {r.hiddenWhy.toLowerCase()}</Badge>}
                </div>
                <div className="flex gap-2">
                  {(r.reported || r.hidden) && (
                    <Act action={settleReview} id={r.id} variant="outline">{r.hidden ? "Put back" : "Keep it up"}</Act>
                  )}
                  {!r.hidden && (
                    <Ask action={settleReview} id={r.id} label="Hide" about={`review by ${r.name}`} title="Hide this review?" description="Low stars stay up. Hide one only for these reasons." confirm="Hide it">
                      <Field label="Why">
                        <Select name="why" defaultValue={r.reported || ""} required>
                          <option value="" disabled>Choose a reason</option>
                          {hideReasons.map((why) => <option key={why}>{why}</option>)}
                        </Select>
                      </Field>
                    </Ask>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
