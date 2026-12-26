import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { requireRole } from "@/server/auth";
import { listApplications } from "@/server/doctors";
import { Approve, Decline, Offer } from "./buttons";

export const metadata: Metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  await requireRole("admin");
  const applications = await listApplications();
  return (
    <>
      <DashboardHeader title="Applications" sub="Check the papers, meet the doctor, then approve" />
      <Card>
        {!applications.length && <CardContent className="pt-[18px] text-muted-foreground">No applications left to check.</CardContent>}
        <ul className="divide-y">
          {applications.map((a) => (
            <li key={a.id} className="flex flex-wrap gap-4 p-5">
              <div className="min-w-0 flex-1 basis-72">
                <b className="block font-semibold">{a.name}</b>
                <span className="block text-small text-muted-foreground">
                  {a.specialty}, {a.waited ? `waiting ${a.waited} ${a.waited === 1 ? "day" : "days"}` : "sent today"}
                </span>
                <span className="my-2 block">
                  {a.status === "checking" ? <Badge tone="wait">Papers to check</Badge>
                    : a.status === "returned" ? <Badge tone="off">Waiting for a new certificate</Badge>
                    : a.meetAt ? <Badge tone="ok">Meeting {a.meetAt}</Badge>
                    : <Badge tone="off">Picking a time to meet</Badge>}
                </span>
                <p className="text-muted-foreground wrap-anywhere">
                  {a.degrees}. {a.years} {a.years === 1 ? "year" : "years"} in practice. BMDC {a.bmdcNo}. {a.phone}, {a.email}.
                </p>
                <p className="mt-1.5 flex flex-wrap gap-x-4">
                  {[["BMDC certificate", a.cert], ["Degree certificate", a.degreeCert], ["Photo", a.photo]].map(([label, href]) => (
                    <a key={label} href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center font-semibold text-link underline underline-offset-4">
                      {label}
                    </a>
                  ))}
                </p>
              </div>
              <div className="flex flex-wrap items-start gap-2">
                {a.status === "checking" && <Offer id={a.id} name={a.name} />}
                {a.status === "meeting" && a.meetAt && <Approve id={a.id} name={a.name} />}
                <Decline id={a.id} name={a.name} />
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
