import Link from "next/link";
import { PayBadge, StatusBadge } from "@/components/badges";
import { Button } from "@/components/ui/button";
import { Ask } from "@/components/visits";
import { clockTime, dayLabel, dayOfMonth, shortDay, taka } from "@/lib/time";
import type { Visit } from "@/server/appointments";
import { cancelVisit } from "./actions";

export function cancelWarning(v: Visit) {
  if (v.pay !== "paid") return "The time goes back to other patients.";
  return v.inTime ? `You get all of your ${taka(v.fee)} back.` : `It is less than 6 hours away, so the ${taka(v.fee)} isn’t returned.`;
}

export function CancelButton({ visit: v }: { visit: Visit }) {
  return (
    <Ask action={cancelVisit} id={v.id} label="Cancel" about={`${v.name}, ${dayLabel(v.day)}`} title="Cancel this visit?" description={cancelWarning(v)} confirm="Cancel the visit" />
  );
}

export function VisitList({ visits }: { visits: Visit[] }) {
  return (
    <ul className="divide-y border-t">
      {visits.map((v) => (
        <li key={v.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-[18px] py-3.5">
          <div className="grid w-12 justify-items-center leading-tight" aria-hidden>
            <span className="text-small text-muted-foreground">{shortDay(v.day)}</span>
            <b className="text-heading-md">{dayOfMonth(v.day)}</b>
          </div>
          <div className="min-w-[200px] flex-1">
            <b className="block font-semibold">{v.doctor}</b>
            <p className="wrap-anywhere text-muted-foreground"><span className="sr-only">{dayLabel(v.day)}, </span>{v.name}, {clockTime(v.minute)}, serial {v.serial}</p>
            <p className="mt-1.5 flex flex-wrap gap-1.5">
              {!v.upcoming && !v.holdUntil && <StatusBadge visit={v} />}
              <PayBadge visit={v} />
            </p>
            {v.cancelledBy && v.cancelledBy !== "patient" && <p className="mt-1 text-small text-muted-foreground">Cancelled by the {v.cancelledBy === "desk" ? "clinic" : "doctor"}{v.cancelReason && `: ${v.cancelReason}`}</p>}
          </div>
          {v.pay !== "unpaid" && (
            <Button asChild variant="outline" size="md"><Link href={`/patient/visits/${v.id}/receipt`} aria-label={`Receipt, ${v.name}, ${dayLabel(v.day)}`}>Receipt</Link></Button>
          )}
          {v.holdUntil && (
            <div className="flex gap-2">
              <Button asChild variant="sky" size="md"><Link href={`/book/pay/${v.id}`}>Pay now</Link></Button>
              <CancelButton visit={v} />
            </div>
          )}
          {v.upcoming && (
            <div className="flex gap-2">
              {v.canMove && (
                <Button asChild variant="outline" size="md">
                  <Link href={`/patient/visits/${v.id}/move`} aria-label={`Move, ${v.name}, ${dayLabel(v.day)}`}>Move</Link>
                </Button>
              )}
              <CancelButton visit={v} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
