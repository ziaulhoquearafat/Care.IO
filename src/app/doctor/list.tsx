import Link from "next/link";
import { StatusBadge } from "@/components/badges";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Act, Ask } from "@/components/visits";
import { clockTime } from "@/lib/time";
import type { Visit } from "@/server/appointments";
import { cancel, finish } from "./actions";

export function Patients({ visits }: { visits: Visit[] }) {
  return (
    <ul className="divide-y border-t">
      {visits.map((v) => (
        <li key={v.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-[18px] py-3.5">
          <b className="w-9 text-heading-md tabular-nums">{String(v.serial).padStart(2, "0")}</b>
          <div className="min-w-[200px] flex-1">
            <b className="font-semibold wrap-anywhere">{v.name}{v.age !== null && `, ${v.age}`}</b>
            <p className="text-muted-foreground">{clockTime(v.minute)}</p>
            {v.why && <p className="mt-0.5 wrap-anywhere">{v.why}</p>}
          </div>
          <StatusBadge visit={v} />
          <div className="flex gap-2">
            {(v.status === "checked_in" || v.status === "completed") && (
              <Button asChild size="md" variant={v.status === "checked_in" ? "default" : "outline"}>
                <Link href={`/doctor/visit/${v.id}`} aria-label={`Prescription, ${v.name}`}>{v.status === "checked_in" ? "Write prescription" : "Prescription"}</Link>
              </Button>
            )}
            {v.status === "checked_in" && <Act action={finish} id={v.id} variant="outline" aria-label={`Seen, ${v.name}`}>Seen</Act>}
            {(v.status === "confirmed" || v.status === "checked_in") && (
              <Ask action={cancel} id={v.id} label="Cancel" about={v.name} title={`Cancel ${v.name}’s visit?`} description="They see it under their visits, and anything paid is returned." confirm="Cancel the visit">
                <Field label="Why" hint="The patient reads this."><Input name="reason" maxLength={200} required /></Field>
              </Ask>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
