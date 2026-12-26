import Link from "next/link";
import { PayBadge, StatusBadge } from "@/components/badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { Act, Ask } from "@/components/visits";
import { comingDays } from "@/lib/slots";
import { clockTime, dayLabel, dayOfMonth, shortDay, taka, todayKey } from "@/lib/time";
import { deskDay } from "@/server/appointments";
import { cancel, checkIn, noShow, takePayment } from "./actions";

/** One day at the front desk. The admin's Visits page is the same list. */
export async function Day({ base, search }: { base: string; search: Record<string, string | string[] | undefined> }) {
  const today = todayKey();
  const days = [today, ...comingDays(today)];
  const day = days.find((d) => d === search.day) ?? today;
  const q = String(search.q ?? "").trim().slice(0, 60);
  const { visits, cash, card } = await deskDay(day);
  const words = q.toLowerCase();
  const found = q ? visits.filter((v) => v.name.toLowerCase().includes(words) || v.phone.includes(q) || String(v.serial) === q.replace(/^0/, "")) : visits;
  const doctors = [...new Set(found.map((v) => v.doctor))].sort();
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_280px] xl:items-start">
      <div className="grid gap-4">
        <nav aria-label="Day" className="flex gap-2 overflow-x-auto">
          {days.map((d) => (
            <Button key={d} asChild variant={d === day ? "default" : "outline"} size="md" className="shrink-0">
              <Link href={`${base}?day=${d}`} aria-current={d === day ? "page" : undefined} aria-label={dayLabel(d)}>{d === today ? "Today" : `${shortDay(d)} ${dayOfMonth(d)}`}</Link>
            </Button>
          ))}
        </nav>
        <form role="search" className="flex gap-2">
          <input type="hidden" name="day" value={day} />
          <Input type="search" name="q" defaultValue={q} aria-label="Name, phone or serial" placeholder="Name, phone or serial" />
          <Button type="submit" variant="outline" size="lg">Find</Button>
        </form>
        {!found.length && (
          <Card><CardContent className="pt-[18px] text-muted-foreground">{q ? `Nobody matches “${q}” on this day.` : "No visits booked for this day."}</CardContent></Card>
        )}
        {doctors.map((doctor) => (
          <Card key={doctor}>
            <CardHeader><CardTitle>{doctor}</CardTitle></CardHeader>
            <ul className="divide-y border-t">
              {found.filter((v) => v.doctor === doctor).map((v) => {
                const live = v.status === "confirmed" || v.status === "checked_in";
                const about = `${v.name}, serial ${v.serial}`;
                return (
                  <li key={v.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-[18px] py-3">
                    <b className="w-9 text-heading-md tabular-nums">{String(v.serial).padStart(2, "0")}</b>
                    <div className="min-w-[180px] flex-1">
                      <b className="font-semibold wrap-anywhere">{v.name}{v.age !== null && `, ${v.age}`}</b>
                      <p className="text-muted-foreground">{clockTime(v.minute)}, {v.phone}</p>
                      <p className="mt-1.5 flex flex-wrap gap-1.5"><StatusBadge visit={v} /><PayBadge visit={v} /></p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {v.status === "confirmed" && day === today && <Act action={checkIn} id={v.id} aria-label={`Check in ${about}`}>Check in</Act>}
                      {v.pay === "unpaid" && v.status !== "cancelled" && v.status !== "no_show" && (
                        <>
                          <Act action={takePayment} id={v.id} method="cash" variant="outline" aria-label={`Took ${taka(v.fee)} cash from ${about}`}>Took cash</Act>
                          <Act action={takePayment} id={v.id} method="card" variant="outline" aria-label={`Took ${taka(v.fee)} by card from ${about}`}>Took card</Act>
                        </>
                      )}
                      {v.status === "confirmed" && v.started && <Act action={noShow} id={v.id} variant="outline" aria-label={`Didn’t come, ${about}`}>Didn’t come</Act>}
                      {live && (
                        <Ask action={cancel} id={v.id} label="Cancel" about={about} title={`Cancel ${v.name}’s visit?`}
                          description={v.pay === "paid" ? `${taka(v.fee)} is marked to be returned.` : "The time becomes free again."} confirm="Cancel the visit" />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
      <Card className="max-xl:order-first">
        <CardHeader><CardTitle>Taken today</CardTitle></CardHeader>
        <CardContent>
          <p className="font-display text-display-sm font-semibold">{taka(cash + card)}</p>
          <dl className="mt-2 grid grid-cols-[1fr_auto] gap-y-1">
            <dt>Cash</dt><dd>{taka(cash)}</dd>
            <dt>Card</dt><dd>{taka(card)}</dd>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
