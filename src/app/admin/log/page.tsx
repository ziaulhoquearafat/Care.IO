import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { logKinds } from "@/models/log";
import { requireRole } from "@/server/auth";
import { listLog } from "@/server/log";

export const metadata: Metadata = { title: "Audit log" };

const at = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

export default async function LogPage({ searchParams }: PageProps<"/admin/log">) {
  await requireRole("admin");
  const search = await searchParams;
  const kind = String(search.kind ?? "");
  const q = String(search.q ?? "").slice(0, 60);
  const rows = await listLog(kind, q);
  return (
    <>
      <DashboardHeader title="Audit log" sub="Who changed what, and when. Nobody can edit it" />
      <Card>
        <div className="flex flex-wrap items-center gap-2 p-[18px]">
          <form role="search" className="flex gap-2">
            <input type="hidden" name="kind" value={kind} />
            <Input type="search" name="q" defaultValue={q} aria-label="Person or change" placeholder="Person or change" />
            <Button type="submit" variant="outline" size="lg">Find</Button>
          </form>
          <nav aria-label="Kind" className="flex gap-2 overflow-x-auto">
            {Object.entries({ "": "All", ...logKinds }).map(([key, label]) => (
              <Button key={key} asChild variant={key === kind ? "default" : "outline"} size="md" className="shrink-0">
                <Link href={`/admin/log?${new URLSearchParams({ kind: key, q })}`} aria-current={key === kind ? "page" : undefined}>{label}</Link>
              </Button>
            ))}
          </nav>
        </div>
        {!rows.length ? (
          <CardContent className="text-muted-foreground">{q || kind ? "Nothing matches." : "Changes made by staff and doctors will show here."}</CardContent>
        ) : (
          <ul className="divide-y border-t">
            {rows.map((r) => (
              <li key={r.id} className="grid gap-x-4 px-[18px] py-3 sm:grid-cols-[130px_160px_minmax(0,1fr)]">
                <time dateTime={r.at.toISOString()} className="text-muted-foreground">{at.format(r.at)}</time>
                <span className="wrap-anywhere">{r.who}</span>
                <div className="wrap-anywhere">
                  {r.text}
                  {r.detail && <p className="text-muted-foreground">{r.detail}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
