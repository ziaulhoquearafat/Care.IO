import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { comingDays } from "@/lib/slots";
import { clockTime, dayLabel, dayOfMonth, shortDay, taka, todayKey } from "@/lib/time";
import { requireRole } from "@/server/auth";
import { publicDoctors } from "@/server/public";
import { DeskForm } from "./form";

export const metadata: Metadata = { title: "New booking" };

export default async function NewBooking({ searchParams }: PageProps<"/desk/new">) {
  await requireRole("desk");
  const search = await searchParams;
  const today = todayKey();
  const days = [today, ...comingDays(today)];
  const day = days.find((d) => d === search.day) ?? today;
  const doctors = await publicDoctors({}, { today: true });
  const doctor = doctors.find((d) => d.slug === search.doctor);
  const minute = Number(search.time ?? NaN);
  const free = doctors.map((d) => ({ d, times: d.days.find((x) => x.key === day)!.times })).filter((x) => x.times.length);
  return (
    <>
      <DashboardHeader title="New booking" sub="For someone on the phone or at the desk" />
      <div className="grid gap-4">
        <Card>
          <CardHeader><CardTitle>When</CardTitle></CardHeader>
          <CardContent>
            <nav aria-label="Day" className="flex gap-2 overflow-x-auto pb-1">
              {days.map((d) => (
                <Button key={d} asChild variant={d === day ? "default" : "outline"} size="md" className="shrink-0">
                  <Link href={`/desk/new?day=${d}`} aria-current={d === day ? "page" : undefined} aria-label={dayLabel(d)}>{d === today ? "Today" : `${shortDay(d)} ${dayOfMonth(d)}`}</Link>
                </Button>
              ))}
            </nav>
          </CardContent>
          <ul className="divide-y border-t">
            {free.map(({ d, times }) => (
              <li key={d.slug} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-[18px] py-3">
                <div className="w-56">
                  <b className="block font-semibold">{d.name}</b>
                  <span className="text-muted-foreground">{d.specialty.name}, {taka(d.fee)}</span>
                </div>
                <div className="flex min-w-[200px] flex-1 flex-wrap gap-2">
                  {times.map((t) => {
                    const on = doctor?.slug === d.slug && t === minute;
                    return (
                      <Button key={t} asChild variant={on ? "default" : "outline"} size="md">
                        <Link href={`/desk/new?day=${day}&doctor=${d.slug}&time=${t}`} scroll={false} aria-current={on ? "true" : undefined} aria-label={`${d.name}, ${clockTime(t)}`}>{clockTime(t)}</Link>
                      </Button>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
          {!free.length && <p className="px-[18px] py-4 text-muted-foreground">Nobody has a free time on this day.</p>}
        </Card>
        {/* Stays up after booking, when the time is no longer in the free list. The server refuses a taken one. */}
        {doctor && Number.isInteger(minute) && (
          <DeskForm key={`${doctor.slug} ${day} ${minute}`} doctor={doctor.slug} day={day} minute={minute} isToday={day === today}
            when={`${doctor.name}, ${day === today ? "today" : dayLabel(day)} at ${clockTime(minute)}`} />
        )}
      </div>
    </>
  );
}
