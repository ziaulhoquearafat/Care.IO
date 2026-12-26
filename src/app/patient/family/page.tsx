import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Ask } from "@/components/visits";
import { myFamily } from "@/server/appointments";
import { requireRole } from "@/server/auth";
import { removeMember } from "../actions";
import { EditMember } from "./members";

export const metadata: Metadata = { title: "Family" };

export default async function FamilyPage() {
  await requireRole("patient");
  const people = await myFamily();
  return (
    <>
      <DashboardHeader title="Family" sub="People you can book for from this account">
        <EditMember trigger={<Button size="md">Add someone</Button>} />
      </DashboardHeader>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {people.map((p) => (
          <li key={p.id}>
            <Card className="h-full">
              <CardContent className="pt-[18px]">
                <h2 className="text-heading-sm wrap-anywhere">{p.name}</h2>
                <p className="text-muted-foreground">{p.relation}{p.age !== null && `, ${p.age}`}</p>
                <p className="mt-3">{p.next ? `Next visit: ${p.next}` : "No visit booked"}</p>
                {p.id !== "me" && (
                  <div className="mt-3 flex gap-2">
                    <EditMember member={p} trigger={<Button variant="outline" size="md" aria-label={`Change ${p.name}`}>Change</Button>} />
                    <Ask action={removeMember} id={p.id} label="Remove" about={p.name} title={`Remove ${p.name}?`} description="Visits already booked for them stay." confirm="Remove" />
                  </div>
                )}
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
