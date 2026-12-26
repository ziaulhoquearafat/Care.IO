"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { clockTime, dayLabel, dayOfMonth, shortDay } from "@/lib/time";

export type Shift = { slug: string; name: string; specialty: string; from: number; to: number; free: number };

// The clinic day on the chart: 9 am to 9 pm.
const OPEN = 540;
const LENGTH = 720;

export function WeekRota({ days }: { days: { key: string; shifts: Shift[] }[] }) {
  const [at, setAt] = useState(0);
  const { key, shifts } = days[at];
  return (
    <section className="wrap py-24 lg:py-32">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h2 data-reveal className="text-display-sm">Who’s in this week</h2>
        <div role="group" aria-label="Day" className="flex max-w-full gap-1 overflow-x-auto">
          {days.map((day, i) => (
            <button key={day.key} type="button" aria-pressed={i === at} onClick={() => setAt(i)} aria-label={dayLabel(day.key)}
              className="min-h-11 shrink-0 rounded-control px-3.5 text-ui font-semibold hover:bg-muted aria-pressed:bg-secondary aria-pressed:text-secondary-foreground">
              {shortDay(day.key)} {dayOfMonth(day.key)}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-9">
        <div aria-hidden className="ml-[230px] flex justify-between pb-2.5 text-small text-muted-foreground max-sm:ml-0">
          <span>9 am</span><span>12</span><span>3 pm</span><span>6 pm</span><span>9 pm</span>
        </div>
        {!shifts.length && <p className="border-t py-6 text-muted-foreground">Nobody sits on {dayLabel(key)}.</p>}
        {shifts.map((s) => (
          <div key={s.slug} className="grid min-h-[76px] items-center border-t sm:grid-cols-[230px_minmax(0,1fr)] max-sm:pb-3.5">
            <Link href={`/doctors/${s.slug}`} className="py-2 leading-snug">
              <b className="block font-semibold">{s.name}</b>
              <span className="text-muted-foreground">{s.specialty}</span>
            </Link>
            <div className="relative h-13">
              <Link href={`/doctors/${s.slug}?day=${key}#book`} aria-label={`${s.name}, ${clockTime(s.from)} to ${clockTime(s.to)}, ${s.free || "no"} free`}
                className={cn("absolute inset-y-0 grid content-center overflow-hidden rounded-control px-3 text-small leading-snug font-semibold whitespace-nowrap", s.free ? "bg-sky text-on-sky hover:bg-sky-hover" : "bg-muted text-muted-foreground inset-ring inset-ring-border")}
                style={{ left: `${((s.from - OPEN) / LENGTH) * 100}%`, width: `${((s.to - s.from) / LENGTH) * 100}%` }}>
                <span>
                  {clockTime(s.from).slice(0, -3)}
                  <span className="max-sm:hidden"> to {clockTime(s.to).slice(0, -3)}</span>
                </span>
                <span className="font-normal max-sm:hidden">{s.free ? `${s.free} free` : "Away"}</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
