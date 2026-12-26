import { StatusBadge } from "@/components/badges";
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
            {v.status === "checked_in" && <Act action={finish} id={v.id} aria-label={`Seen, ${v.name}`}>Seen</Act>}
            {(v.status === "confirmed" || v.status === "checked_in") && (
              <Ask action={cancel} id={v.id} label="Cancel" about={v.name} title={`Cancel ${v.name}’s visit?`} description="They get an email, and anything paid is returned." confirm="Cancel the visit">
                <Field label="Why" hint="The patient reads this."><Input name="reason" maxLength={200} required /></Field>
              </Ask>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
